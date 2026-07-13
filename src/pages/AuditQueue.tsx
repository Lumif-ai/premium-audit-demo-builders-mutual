import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Badge from "../components/Badge";
import BulkKickoffModal from "../components/BulkKickoffModal";
import AuditTypeSelector from "../components/AuditTypeSelector";
import {
  computeIdentifiedForAudit,
  getAllAuditsWithPolicies,
  getKickoffPipeline,
  getPreAuditTypeOverride,
  recommendTypeForPolicy,
  sendKickoffForEntries,
  setAuditType,
  setPreAuditTypeOverride,
} from "../services/mockDataService";

export default function AuditQueue() {
  const navigate = useNavigate();

  // Bump to force pipeline re-computation after a bulk send.
  const [refreshKey, setRefreshKey] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [preselectedId, setPreselectedId] = useState<string | undefined>(undefined);
  const [lastBatchSize, setLastBatchSize] = useState<number | null>(null);

  const pipeline = useMemo(() => getKickoffPipeline(), [refreshKey]);
  // Ongoing Audits = audits the insured is actually working on (records flowing,
  // payroll ingested, review underway). NOT_STARTED audits — including ones
  // where we've sent the notification letter but the insured hasn't responded
  // yet — stay in the Upcoming section above with a "Notification sent" badge.
  const auditsWithPolicies = useMemo(
    () => getAllAuditsWithPolicies().filter(({ audit }) => audit.status !== "NOT_STARTED"),
    [refreshKey],
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const isUnderReviewOrCompleted = (audit: { status: string; steps?: Array<{ label: string; status: string }> }) => {
    const isCompleted = audit.status === "COMPLETED";
    const hasReviewStep =
      audit.steps?.some(
        (s) => s.label === "Audit under review" && (s.status === "PENDING" || s.status === "DONE")
      ) ?? false;
    return isCompleted || hasReviewStep;
  };

  const handleRowClick = (auditId: string) => {
    navigate(`/audit/${auditId}`);
  };

  const getDaysUntilAudit = (dueDate: string) => {
    const now = new Date();
    const due = new Date(dueDate);
    const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const openBulkModal = () => {
    setPreselectedId(undefined);
    setModalOpen(true);
  };

  const openSingleModal = (entryId: string) => {
    setPreselectedId(entryId);
    setModalOpen(true);
  };

  const handleSendComplete = ({
    channels,
    selectedIds,
  }: {
    sentAt: string;
    channels: string[];
    selectedIds: string[];
  }) => {
    const selectedEntries = pipeline.filter((e) => selectedIds.includes(e.id));
    sendKickoffForEntries(selectedEntries, channels);
    setLastBatchSize(selectedEntries.length);
    // Bump refresh AFTER the modal finishes its done-state animation read.
    setRefreshKey((k) => k + 1);
  };

  const pending = pipeline.filter((e) => !e.notificationSent);
  const pendingCount = pending.length;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-h1 text-text-primary font-semibold">Audit Queue</h1>
          <p className="mt-1 text-body text-text-muted">Manage upcoming and ongoing audits</p>
        </div>
        {pendingCount > 0 && (
          <button
            type="button"
            onClick={openBulkModal}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white text-caption font-medium rounded-md hover:bg-primary/90 transition-colors shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            Send audit notifications
            <span className="bg-white/20 text-white text-[10px] font-semibold rounded px-1.5 py-0.5 tabular-nums">
              {pendingCount}
            </span>
          </button>
        )}
      </div>

      {/* Last-batch success banner */}
      {lastBatchSize !== null && lastBatchSize > 0 && (
        <div className="bg-accent-success/10 border border-accent-success/30 rounded-lg px-4 py-3 flex items-center gap-3">
          <svg className="w-5 h-5 text-accent-success flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <div className="flex-1 min-w-0">
            <div className="text-caption font-medium text-text-primary">
              {lastBatchSize} audit {lastBatchSize === 1 ? "notification" : "notifications"} sent.
            </div>
            {/* Pass AF (#4) — automated virtual-call setup confirmation. */}
            <div className="text-caption text-text-secondary">
              For virtual audits, the Teams call was scheduled automatically and the invite sent to the insured.
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLastBatchSize(null)}
            aria-label="Dismiss"
            className="text-text-label hover:text-text-primary"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* Upcoming / Kickoff Pipeline */}
      {pipeline.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-h2 text-text-primary font-semibold">Upcoming Audits</h2>
              <p className="mt-1 text-body text-text-muted">
                Policies and audits awaiting an audit notification letter. Click any row to send individually, or use the bulk action above.
              </p>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="divide-y divide-gray-200">
              {pipeline.map((entry) => {
                const dueDate = entry.dueDate;
                const daysUntil = getDaysUntilAudit(dueDate);
                const isUrgent = daysUntil <= 14;
                const sent = !!entry.notificationSent;

                return (
                  <div
                    key={entry.id}
                    className={`p-6 transition-colors ${
                      sent ? "bg-gray-50" : "hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                          <h3 className="text-body font-semibold text-text-primary truncate">
                            {entry.policy.name}
                          </h3>
                          {/* Lifecycle stage. Records-in = payroll/disbursement
                              already auto-synced via integration, so the AI has
                              everything it needs. No audit object yet = pre-audit. */}
                          {!entry.audit ? (
                            <span className="text-[10px] uppercase tracking-wider text-text-label bg-gray-100 rounded px-1.5 py-0.5">
                              Pre-audit
                            </span>
                          ) : entry.audit.recordsReceived ? (
                            <span className="text-[10px] uppercase tracking-wider text-accent-success bg-accent-success/10 rounded px-1.5 py-0.5">
                              Records in · audit ready
                            </span>
                          ) : (
                            <span className="text-[10px] uppercase tracking-wider text-amber-700 bg-amber-100 rounded px-1.5 py-0.5">
                              Awaiting records
                            </span>
                          )}
                          {sent ? (
                            <Badge variant="LOW">Notification sent</Badge>
                          ) : (
                            <Badge variant={isUrgent ? "HIGH" : "MEDIUM"}>
                              {isUrgent ? "Urgent" : "Upcoming"}
                            </Badge>
                          )}
                          {/* Pass V / W — audit type chip + AI reasoning. For
                              AUDIT READY rows the source is audit.auditTypeRecommendation;
                              for PRE-AUDIT rows we derive a recommendation from
                              policy facts and track the auditor's preselect via
                              setPreAuditTypeOverride. */}
                          {(() => {
                            const policyRec = entry.audit?.auditTypeRecommendation
                              ? entry.audit.auditTypeRecommendation
                              : recommendTypeForPolicy(entry.policy);
                            const preselect = entry.audit
                              ? entry.audit.type
                              : (getPreAuditTypeOverride(entry.policy.id) ?? policyRec.recommendedType);
                            return (
                              <div
                                onClick={(e) => {
                                  e.stopPropagation();
                                  e.preventDefault();
                                }}
                                onMouseDown={(e) => e.stopPropagation()}
                              >
                                <AuditTypeSelector
                                  size="sm"
                                  value={preselect}
                                  recommendation={policyRec}
                                  onChange={(next) => {
                                    if (entry.audit) {
                                      setAuditType(entry.audit.id, next);
                                    } else {
                                      setPreAuditTypeOverride(entry.policy.id, next);
                                    }
                                    setRefreshKey((k) => k + 1);
                                  }}
                                  // Reasoning lives in the row-level italic
                                  // line below; hide the chip ⓘ tooltip to
                                  // avoid duplicating the same text.
                                  hideProvenance
                                />
                              </div>
                            );
                          })()}
                        </div>
                        {/* AI reasoning line — italicized, shown for both
                            AUDIT READY and PRE-AUDIT rows. */}
                        {!sent && (() => {
                          const rec = entry.audit?.auditTypeRecommendation
                            ? entry.audit.auditTypeRecommendation
                            : recommendTypeForPolicy(entry.policy);
                          const recLabel =
                            rec.recommendedType === "VIRTUAL"
                              ? "Virtual"
                              : rec.recommendedType === "FIELD"
                                ? "Field"
                                : "Self-service";
                          return (
                            <div className="mb-2 text-[11px] text-text-muted italic leading-snug max-w-3xl">
                              <span className="text-primary font-medium not-italic">
                                AI recommends {recLabel}
                                {typeof rec.confidence === "number" && (
                                  <span className="text-text-label font-normal not-italic">
                                    {" "}
                                    · {rec.confidence}% confidence
                                  </span>
                                )}
                                :
                              </span>{" "}
                              {rec.reasoning}
                            </div>
                          );
                        })()}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-caption">
                          <div>
                            <span className="text-text-label">Policy Number: </span>
                            <span className="text-text-primary">{entry.policy.policyNumber}</span>
                          </div>
                          <div>
                            <span className="text-text-label">Premium: </span>
                            <span className="text-text-primary">{formatCurrency(entry.policy.writtenPremium)}</span>
                          </div>
                          <div>
                            <span className="text-text-label">Due: </span>
                            <span className={`text-text-primary font-medium ${isUrgent && !sent ? "text-accent-warning" : ""}`}>
                              {formatDate(dueDate)}
                            </span>
                          </div>
                          <div>
                            <span className="text-text-label">{sent ? "Sent: " : "Days Until Due: "}</span>
                            <span className={`text-text-primary font-medium ${isUrgent && !sent ? "text-accent-warning" : ""}`}>
                              {sent
                                ? formatDate(entry.notificationSent!.sentAt)
                                : `${daysUntil} ${daysUntil === 1 ? "day" : "days"}`}
                            </span>
                          </div>
                        </div>
                        <div className="mt-2 flex items-center gap-2 text-caption flex-wrap">
                          <span className="text-text-label">Recipient: </span>
                          <span className="text-text-muted">{entry.contactEmail}</span>
                          <span className="text-text-muted">•</span>
                          <span className="text-text-label">State: </span>
                          <span className="text-text-muted">{entry.policy.primaryState}</span>
                          {entry.policy.additionalStates && entry.policy.additionalStates.length > 0 && (
                            <>
                              <span className="text-text-muted">•</span>
                              <span className="text-text-muted">
                                +{entry.policy.additionalStates.length} additional
                              </span>
                            </>
                          )}
                          <span className="text-text-muted">•</span>
                          <span className="text-text-label">Industry: </span>
                          <span className="text-text-muted">{entry.policy.industry}</span>
                        </div>
                      </div>
                      <div className="ml-6 flex-shrink-0">
                        {sent ? (
                          <span className="inline-flex items-center gap-2 text-caption text-text-muted">
                            <svg className="w-4 h-4 text-accent-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            {entry.notificationSent!.channels.join(" + ")}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openSingleModal(entry.id)}
                            className={`inline-flex items-center gap-1 text-caption font-medium transition-colors hover:underline ${
                              isUrgent ? "text-accent-warning hover:text-accent-warning/80" : "text-primary hover:text-primary/80"
                            }`}
                          >
                            {isUrgent ? "Send now" : "Send notification"}
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Ongoing Audits Table */}
      <div>
        <h2 className="text-h2 text-text-primary font-semibold mb-4">Ongoing Audits</h2>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                  Policy Name
                </th>
                <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                  State
                </th>
                <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                  Written Premium
                </th>
                <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                  Audit Type
                </th>
                <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                  Due Date
                </th>
                <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                  Misclassified Workers
                </th>
                <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                  Premium Increase Identified
                </th>
                <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                  Subcontractor COIs Missing
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {auditsWithPolicies.map(({ audit, policy }) => (
                <tr
                  key={audit.id}
                  onClick={() => handleRowClick(audit.id)}
                  className="hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <td className="px-6 py-4 whitespace-nowrap text-body font-medium text-text-primary">
                    {policy.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-body text-text-muted">
                    {policy.primaryState}
                    {policy.additionalStates && policy.additionalStates.length > 0 && (
                      <span className="text-caption text-text-label ml-1">
                        (+{policy.additionalStates.length})
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-body text-text-muted">
                    {formatCurrency(policy.writtenPremium)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-body text-text-muted">
                    {audit.type.replace("_", " ")}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge variant={audit.status}>{audit.status.replace("_", " ")}</Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-body text-text-muted">
                    {formatDate(audit.dueDate)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-body text-text-muted">
                    {isUnderReviewOrCompleted(audit) && audit.misclassifiedWorkers !== undefined
                      ? audit.misclassifiedWorkers
                      : "—"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-body text-text-muted">
                    {isUnderReviewOrCompleted(audit)
                      ? (() => {
                          // Pass Q — live wedge so this column matches AuditOverview + Workbench
                          // after disbursement/field-notes ingestion.
                          const t = computeIdentifiedForAudit(audit.id).total;
                          return t > 0 ? formatCurrency(t) : "—";
                        })()
                      : "—"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-body text-text-muted">
                    {isUnderReviewOrCompleted(audit) && audit.subcontractorCoisMissing !== undefined
                      ? audit.subcontractorCoisMissing
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <BulkKickoffModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        entries={pipeline}
        preselectedId={preselectedId}
        onSendComplete={handleSendComplete}
      />
    </div>
  );
}
