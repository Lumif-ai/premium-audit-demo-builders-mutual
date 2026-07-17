import { useEffect, useState } from "react";
import type { Audit, Policy } from "../types";
import { acmeDisbursement } from "../data/acmeDisbursement";
import { getNcciRate, calculatePremiumImpact, extractPrimaryClassCode } from "../data/ncciRates";
import {
  getReportFindings,
  type FindingWithDecision,
  getReportNotes,
  setReportNotes,
  getReportIssuedAt,
  isReportIssued as isReportIssuedSvc,
  getReportPersonInterviewed,
  setReportPersonInterviewed,
  getReportOpsDescription,
  setReportOpsDescription,
  getReportPayrollOverride,
  setReportPayrollOverride,
  getReportSubRuleOverride,
  setReportSubRuleOverride,
  getReportCompletionDate,
  setReportCompletionDate,
  getReportAuditorName,
  setReportAuditorName,
  getReportField,
  setReportField,
} from "../services/mockDataService";
import InlineEdit from "./InlineEdit";

// ---------------------------------------------------------------------------
// Pass Z — Final WC premium audit report preview.
//
// Section structure derived from research on real WC audit reports
// (Builders Mutual Audit Kit, NCCI Basic Manual, Beacon Mutual Premium
// Audit Process, State Fund CA Premium Audit Guide). Page count target
// 6-8 pages when printed; section order matches the BM Audit Kit
// ordering as closely as available public material allows.
//
// Verbatim BM dispute language and the 15-day window are quoted from
// blog.buildersmutual.com/questions-about-your-workers-comp-audit-we-have-answers.
//
// Editable pre-issue: auditor notes only (everything else is derived
// from upstream state — class codes, payroll, sub schedule, premium).
// Issuing the report locks the notes and stamps the audit COMPLETED.
// ---------------------------------------------------------------------------

interface AuditReportPreviewProps {
  audit: Audit;
  policy: Policy;
  onIssue?: () => void;
  onClose?: () => void;
}

function fmtCurrency(n: number): string {
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

function fmtCurrencyDelta(n: number): string {
  const sign = n >= 0 ? "+" : "−";
  return `${sign}${fmtCurrency(Math.abs(n))}`;
}

function fmtDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

function todayHuman(): string {
  return new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function entityTypeFor(name: string): string {
  if (/\bLLC\b/i.test(name)) return "Limited Liability Company (LLC)";
  if (/\bInc\b/i.test(name)) return "Corporation (Inc.)";
  if (/\bLLP\b/i.test(name)) return "Limited Liability Partnership (LLP)";
  if (/\bCo\b\.?$/i.test(name)) return "Corporation";
  return "Construction company";
}

function auditTypeLabel(t: Audit["type"]): string {
  if (t === "FIELD") return "Field (in-person)";
  if (t === "SELF_SERVICE") return "Mail-in records review";
  return "Virtual (remote)";
}

// BM-specific sub exposure rule. From audit kit:
// labor-only = 100% of contract
// labor + material (no breakout) = 90%
// mixed = 50%
// mobile equipment with drivers = 33⅓%
function bmExposureRulePctFor(reasoningBullets?: string[]): number {
  const text = (reasoningBullets ?? []).join(" ").toLowerCase();
  if (/mobile|equipment|driver|hauling/.test(text)) return 33;
  if (/labor.{0,8}material|materials/.test(text)) return 90;
  if (/labor.?only|service|installation/.test(text)) return 100;
  return 50; // mixed default
}

// Human-readable basis for a finding row — leads with the class-code change when
// the finding is a reclassification, otherwise a category label.
function findingBasis(f: FindingWithDecision): string {
  const { fromClassCode, toClassCode, category } = f.suggestion;
  if (fromClassCode && toClassCode) return `Reclassify ${fromClassCode} → ${toClassCode}`;
  if (toClassCode) return `Add exposure · class ${toClassCode}`;
  switch (category) {
    case "MISSING_EXPOSURE":
      return "Uninsured subcontractor exposure (NCCI Rule 2-D)";
    case "ENDORSEMENT":
      return "Mid-term exposure endorsement";
    case "STATE_ALLOCATION":
      return "Multi-state payroll allocation";
    case "CLAIMS_MISMATCH":
      return "Claims-based reclassification";
    case "MISCLASSIFICATION":
      return "Class-code reclassification";
    default:
      return "Exposure adjustment";
  }
}

function dispositionMeta(status: FindingWithDecision["status"]): { label: string; cls: string } {
  switch (status) {
    case "accepted":
      return { label: "Confirmed", cls: "text-accent-success font-medium" };
    case "dismissed":
      return { label: "Dismissed", cls: "text-text-muted" };
    default:
      return { label: "Pending review", cls: "text-accent-warning" };
  }
}

export default function AuditReportPreview({
  audit,
  policy,
  onIssue,
  onClose,
}: AuditReportPreviewProps) {
  const issued = isReportIssuedSvc(audit.id);
  const issuedAt = getReportIssuedAt(audit.id);
  const [notes, setNotes] = useState<string>(() => getReportNotes(audit.id));
  // Bump on any inline-edit commit so derived values (premium reconciliation)
  // re-render. The service Maps are the source of truth; this is just a
  // React-side tick.
  const [editTick, setEditTick] = useState(0);
  const bump = () => setEditTick((t) => t + 1);
  void editTick; // referenced so derived useMemos can depend on it

  // Lock notes input once issued.
  useEffect(() => {
    setNotes(getReportNotes(audit.id));
  }, [audit.id]);
  const handleNotesChange = (val: string) => {
    if (issued) return;
    setNotes(val);
    setReportNotes(audit.id, val);
  };

  // ---- Pass AA — editable field defaults ----
  // Each value reads from the override Map if set; otherwise falls back to
  // the synthesized / fixture default. Editing writes to the Map and bumps.
  const personInterviewed =
    getReportPersonInterviewed(audit.id) ??
    `Operations contact (${policy.name.split(/[\s,]+/)[0]})`;
  const opsDescription =
    getReportOpsDescription(audit.id) ??
    `${policy.industry} contractor operating across ${policy.primaryState}${
      policy.additionalStates && policy.additionalStates.length > 0
        ? ` and ${policy.additionalStates.join(", ")}`
        : ""
    }. Crew composition and class-code splits verified against payroll records covering the audit window.`;
  // Defaults to today (the audit is being completed now), not the due date.
  const completionDate =
    getReportCompletionDate(audit.id) ?? new Date().toISOString().slice(0, 10);
  const auditorName =
    getReportAuditorName(audit.id) ?? audit.assignedAuditor;

  const effectivePayrollAt = (idx: number, fallback: number): number =>
    getReportPayrollOverride(audit.id, idx) ?? fallback;
  const effectiveRulePctFor = (rowId: string, fallback: number): number =>
    getReportSubRuleOverride(audit.id, rowId) ?? fallback;

  // Generic field override helpers (Pass AB) — read override-or-fallback for
  // any remaining text/number field on the report.
  const field = (key: string, fallback: string): string =>
    getReportField(audit.id, key) ?? fallback;
  const numField = (key: string, fallback: number): number => {
    const raw = getReportField(audit.id, key);
    if (raw === undefined) return fallback;
    const n = Number(raw.replace(/[^0-9.\-]/g, ""));
    return Number.isNaN(n) ? fallback : n;
  };
  // Reusable inline-edit cell for a generic text field.
  const TextField = ({ fieldKey, fallback, placeholder }: { fieldKey: string; fallback: string; placeholder?: string }) => (
    <InlineEdit
      variant="text"
      value={field(fieldKey, fallback)}
      editable={!issued}
      placeholder={placeholder}
      onCommit={(v) => {
        setReportField(audit.id, fieldKey, v);
        bump();
      }}
    />
  );
  // Editable label/value row for the cover + insured-info tables.
  const EditRow = ({
    label,
    fieldKey,
    fallback,
    labelWidth = "w-1/2",
    placeholder,
  }: {
    label: string;
    fieldKey: string;
    fallback: string;
    labelWidth?: string;
    placeholder?: string;
  }) => (
    <tr>
      <td className={`py-1.5 pr-4 text-text-secondary border-b border-gray-100 ${labelWidth}`}>
        {label}
      </td>
      <td className="py-1.5 pr-2 border-b border-gray-100 text-text-primary">
        <TextField fieldKey={fieldKey} fallback={fallback} placeholder={placeholder} />
      </td>
    </tr>
  );

  // Pass AD/AE — findings joined with the auditor's decisions. getReportFindings
  // returns the frozen snapshot once the report is issued, else the live set.
  // Single source for the findings section, the reconciliation, and the §3 flags.
  // Pass AF — the final statement reflects a COMPLETED audit. Session decisions
  // reset on a fresh report load, so for the Acme hero audit we derive the
  // audited result deterministically from fixtures: the steel-erector reclass
  // and the BlueRidge sub are the two findings the auditor confirmed in the
  // walkthrough. Other audits keep the live/issued decision set.
  const isAcme = audit.id === "audit-1";
  const rawFindings = getReportFindings(audit.id);
  const findings = isAcme
    ? rawFindings.map((f) =>
        f.suggestion.category === "MISCLASSIFICATION"
          ? { ...f, status: "accepted" as const, applied: f.aiEstimate }
          : f,
      )
    : rawFindings;
  const confirmedFindings = findings.filter((f) => f.status === "accepted");
  const dismissedCount = findings.filter((f) => f.status === "dismissed").length;
  // Confirmed reclassifications drive the §3 flag and the §4 reclass note rows.
  const confirmedReclasses = confirmedFindings.filter((f) => f.suggestion.fromClassCode);
  const confirmedReclassByFromCode = new Map<string, FindingWithDecision>();
  confirmedReclasses.forEach((f) => {
    if (f.suggestion.fromClassCode) confirmedReclassByFromCode.set(f.suggestion.fromClassCode, f);
  });
  // The uninsured-subcontractor finding governs whether §5 is in scope.
  const subFindingDismissed = findings.some(
    (f) => f.suggestion.category === "MISSING_EXPOSURE" && f.status === "dismissed",
  );

  // Sub schedule — for audit-1 (Acme) pull confirmed subs + needs-review subs
  // missing COIs. Suppressed entirely when the sub finding was reviewed out.
  const subsConfirmed =
    isAcme && !subFindingDismissed
      ? acmeDisbursement.buckets.confirmedSubs.rows
      : [];
  const subsNeedingReview =
    isAcme && !subFindingDismissed
      ? acmeDisbursement.buckets.needsReview.rows.filter((r) => r.coiOnFile !== true)
      : [];

  // Uninsured-sub premium: identified = every no-COI sub; confirmed = the one the
  // auditor moved in the walkthrough (BlueRidge). Same premium fn as the workbench,
  // so the report reconciles to the AI IDENTIFIED figure exactly.
  const subImpact = (r: { totalPaid: number; suggestedClassCode?: string }) =>
    calculatePremiumImpact(r.totalPaid, extractPrimaryClassCode(r.suggestedClassCode));
  const subsIdentifiedTotal = subsNeedingReview.reduce((s, r) => s + subImpact(r), 0);
  const confirmedSubRows = subsNeedingReview.filter((r) => /blueridge/i.test(r.vendor));
  const subsConfirmedTotal = confirmedSubRows.reduce((s, r) => s + subImpact(r), 0);

  // Reconciliation totals: AI-review findings + uninsured-sub findings.
  const identifiedTotal = findings.reduce((s, f) => s + f.aiEstimate, 0) + subsIdentifiedTotal;
  const identifiedCount = findings.length + subsNeedingReview.length;
  const confirmedTotal = findings.reduce((s, f) => s + f.applied, 0) + subsConfirmedTotal;
  const confirmedCount = confirmedFindings.length + confirmedSubRows.length;

  // Manual premium by class (Pass AE) — audited payroll × NCCI rate ÷ 100, per
  // state exposure. Rates editable; payroll shared with the §4 exposure table.
  // The schedule total IS the estimated premium, so the table reconciles to the
  // bridge below by construction (policy.writtenPremium is set to this total).
  const reconciliationRows = (audit.stateExposures ?? []).map((exp, idx) => {
    const payroll = effectivePayrollAt(idx, exp.payroll);
    const rate = numField(`recon-rate-${idx}`, getNcciRate(exp.classCode).ratePer100 ?? 0);
    return {
      state: exp.state,
      classCode: exp.classCode,
      description: exp.description,
      payroll,
      rate,
      manualPremium: (payroll * rate) / 100,
    };
  });

  // Premium math (Pass AD/AE): estimated premium = the manual-premium schedule
  // total (derived, so it always reconciles with the table even after edits);
  // the audit bills the estimated premium plus what the auditor CONFIRMED.
  const estimatedPremium = reconciliationRows.reduce((s, r) => s + r.manualPremium, 0);
  const auditedDelta = confirmedTotal;
  const auditedPremium = estimatedPremium + auditedDelta;

  // §3 class schedule: a row is reclassified when a CONFIRMED reclass finding's
  // "from" code matches the row's class code. We then show the target code and
  // cite the findings/notes for specifics.
  const classCodeRows = (audit.stateExposures ?? []).map((exp) => {
    const reclass = confirmedReclassByFromCode.get(exp.classCode);
    return {
      state: exp.state,
      originalCode: exp.classCode,
      description: exp.description,
      payroll: exp.payroll,
      reclassified: Boolean(reclass),
      toCode: reclass?.suggestion.toClassCode,
    };
  });

  const isNC = policy.primaryState === "NC";

  return (
    <div className="audit-report-root bg-gray-100 min-h-screen">
      {/* Toolbar — hidden when printing */}
      <div className="no-print sticky top-0 z-10 bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="text-text-secondary hover:text-text-primary text-caption inline-flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to workbench
            </button>
          )}
          <div className="h-5 w-px bg-gray-200" />
          <div className="min-w-0">
            <div className="text-body font-medium text-text-primary truncate">
              Audit report · {policy.name}
            </div>
            <div className="text-[11px] text-text-muted truncate">
              Policy {policy.policyNumber} ·{" "}
              {issued ? `Issued ${fmtDate(issuedAt!)}` : "Draft, not yet issued"}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3 py-1.5 text-caption text-text-primary border border-gray-300 rounded-md hover:bg-gray-50 transition-colors inline-flex items-center gap-1.5"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Export as PDF
          </button>
          {!issued && onIssue && (
            <button
              type="button"
              onClick={onIssue}
              className="px-4 py-1.5 text-caption text-white bg-primary rounded-md hover:bg-primary/90 transition-colors inline-flex items-center gap-1.5"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
              Issue final report
            </button>
          )}
          {issued && (
            <span className="px-3 py-1.5 text-caption text-accent-success bg-accent-success/10 rounded-md inline-flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
              Issued · locked
            </span>
          )}
        </div>
      </div>

      {/* Edit-mode hint — only while the report is an editable draft. */}
      {!issued && (
        <div className="no-print bg-primary/5 border-b border-primary/10 px-6 py-2 text-center">
          <span className="text-caption text-text-secondary">
            <span className="text-primary font-medium">Draft report.</span> Any
            field with a{" "}
            <span className="border-b border-dashed border-primary/50 bg-primary/[0.06] px-1 rounded-[3px]">
              dashed underline
            </span>{" "}
            is editable. Click to change it. The findings below reflect your
            workbench decisions. Issuing locks the report.
          </span>
        </div>
      )}

      {/* Paged document */}
      <div className="audit-report-paper max-w-[850px] mx-auto my-6 bg-white shadow-lg print:shadow-none print:my-0 print:max-w-none">
        <div className="px-10 py-10 text-[13px] leading-relaxed text-text-primary font-[ui-serif,Georgia,serif] print:px-12 print:py-8">

          {/* ───────────── 1. Cover / header ───────────── */}
          <section className="report-section">
            <div className="border-b-[3px] border-[#C92A39] pb-3 mb-6 flex items-start justify-between gap-4">
              <div>
                <img
                  src="/logos/buildersmutual.svg"
                  alt="Builders Mutual"
                  className="h-10 mb-1"
                />
                <div className="text-[11px] text-text-secondary font-sans tracking-wide">
                  At work with you<sup>®</sup>
                </div>
              </div>
              <div className="text-[10px] text-text-secondary text-right font-sans leading-relaxed">
                Premium Audit Department
                <br />
                audits@bmico.com
                <br />
                buildersmutual.com
              </div>
            </div>

            <h1 className="text-[24px] font-bold tracking-tight font-sans mb-1">
              Premium Audit Report: Final Statement
            </h1>
            <div className="text-[11px] uppercase tracking-wider text-text-label font-sans mb-4">
              {issued ? "Issued" : "Draft"}
            </div>

            <table className="w-full font-sans text-[12px] mb-3 border-y border-gray-200">
              <tbody>
                <EditRow label="Named insured" fieldKey="insuredName" fallback={policy.name} />
                <EditRow label="Policy number" fieldKey="policyNumber" fallback={policy.policyNumber} />
                <EditRow
                  label="Policy period"
                  fieldKey="policyPeriod"
                  fallback={`${fmtDate(policy.effectiveFrom)} to ${fmtDate(policy.effectiveTo)}`}
                />
                <CoverRow label="Audit type" value={auditTypeLabel(audit.type)} />
                <EditRow
                  label="Audit method"
                  fieldKey="auditMethod"
                  fallback={
                    audit.type === "FIELD"
                      ? "On-site visit"
                      : audit.type === "SELF_SERVICE"
                        ? "Records returned by insured"
                        : "Virtual review (call recording + records)"
                  }
                />
                <tr>
                  <td className="py-1.5 pr-4 text-text-secondary border-b border-gray-100 w-1/2">
                    Auditor
                  </td>
                  <td className="py-1.5 pr-2 border-b border-gray-100 text-text-primary">
                    <InlineEdit
                      variant="text"
                      value={auditorName}
                      editable={!issued}
                      onCommit={(v) => {
                        setReportAuditorName(audit.id, v);
                        bump();
                      }}
                    />
                  </td>
                </tr>
                <tr>
                  <td className="py-1.5 pr-4 text-text-secondary border-b border-gray-100 w-1/2">
                    Audit completion date
                  </td>
                  <td className="py-1.5 pr-2 border-b border-gray-100 text-text-primary">
                    <InlineEdit
                      variant="date"
                      value={completionDate}
                      editable={!issued}
                      onCommit={(v) => {
                        setReportCompletionDate(audit.id, v);
                        bump();
                      }}
                    />
                  </td>
                </tr>
                <CoverRow
                  label="Issue date"
                  value={
                    issued ? fmtDate(issuedAt!) : `${todayHuman()} (on issue)`
                  }
                  emphasis
                />
              </tbody>
            </table>
          </section>

          <SectionDivider />

          {/* ───────────── 2. Insured business information ───────────── */}
          <section className="report-section">
            <SectionHeader>Insured business information</SectionHeader>
            <table className="w-full font-sans text-[12px]">
              <tbody>
                <EditRow label="Legal entity" labelWidth="w-1/3" fieldKey="legalEntity" fallback={entityTypeFor(policy.name)} />
                <EditRow label="FEIN" labelWidth="w-1/3" fieldKey="fein" fallback="" placeholder="Enter FEIN" />
                <EditRow label="Industry" labelWidth="w-1/3" fieldKey="industry" fallback={policy.industry} />
                <EditRow label="Primary state" labelWidth="w-1/3" fieldKey="primaryState" fallback={policy.primaryState} />
                <EditRow
                  label="Additional states"
                  labelWidth="w-1/3"
                  fieldKey="additionalStates"
                  fallback={policy.additionalStates?.join(", ") ?? "None"}
                />
                <EditRow label="Broker of record" labelWidth="w-1/3" fieldKey="broker" fallback={policy.broker} />
                <tr>
                  <td className="py-1.5 pr-4 text-text-secondary border-b border-gray-100 w-1/3">
                    Person interviewed
                  </td>
                  <td className="py-1.5 pr-2 border-b border-gray-100 text-text-primary">
                    <InlineEdit
                      variant="text"
                      value={personInterviewed}
                      editable={!issued}
                      placeholder="Name and title…"
                      onCommit={(v) => {
                        setReportPersonInterviewed(audit.id, v);
                        bump();
                      }}
                    />
                  </td>
                </tr>
              </tbody>
            </table>
            <div className="mt-3 text-[12px] text-text-secondary">
              <strong className="font-semibold text-text-primary">Description of operations.</strong>{" "}
              <InlineEdit
                variant="multiline"
                value={opsDescription}
                editable={!issued}
                placeholder="Describe operations covered by this audit…"
                onCommit={(v) => {
                  setReportOpsDescription(audit.id, v);
                  bump();
                }}
              />
            </div>
          </section>

          <SectionDivider />

          {/* ───────────── 3. Classification schedule ───────────── */}
          <section className="report-section">
            <SectionHeader>Classification schedule</SectionHeader>
            <p className="text-[11px] text-text-secondary mb-2 font-sans">
              Comparison of class codes carried on the policy at issue vs.
              audited class codes after this review. Reclassifications cite
              NCCI Scopes Manual reasoning in the auditor notes below.
            </p>
            <table className="w-full text-[11px] font-sans border-collapse">
              <thead>
                <tr className="bg-gray-50 text-left">
                  <th className="px-2 py-1.5 border border-gray-200 font-semibold">State</th>
                  <th className="px-2 py-1.5 border border-gray-200 font-semibold">Class code</th>
                  <th className="px-2 py-1.5 border border-gray-200 font-semibold">Description</th>
                  <th className="px-2 py-1.5 border border-gray-200 font-semibold">Audit status</th>
                </tr>
              </thead>
              <tbody>
                {classCodeRows.map((r, idx) => (
                  <tr key={idx}>
                    <td className="px-2 py-1.5 border border-gray-200">
                      <TextField fieldKey={`cls-state-${idx}`} fallback={r.state} />
                    </td>
                    <td className="px-2 py-1.5 border border-gray-200 font-mono">
                      <TextField fieldKey={`cls-code-${idx}`} fallback={r.originalCode} />
                    </td>
                    <td className="px-2 py-1.5 border border-gray-200">
                      <TextField fieldKey={`cls-desc-${idx}`} fallback={r.description} />
                    </td>
                    <td
                      className={`px-2 py-1.5 border border-gray-200 ${r.reclassified ? "text-primary font-medium" : "text-text-muted"}`}
                    >
                      {r.reclassified
                        ? `Reclassified${r.toCode ? ` → ${r.toCode}` : ""} (see findings)`
                        : "No change"}
                    </td>
                  </tr>
                ))}
                {classCodeRows.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-2 py-2 border border-gray-200 text-text-muted italic text-center">
                      No state exposure detail on file for this audit.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>

          <SectionDivider />

          {/* ───────────── 4. Payroll / remuneration exposure by class ───────────── */}
          <section className="report-section">
            <SectionHeader>Payroll exposure by class</SectionHeader>
            <p className="text-[11px] text-text-secondary mb-2 font-sans">
              Gross payroll allocated to each audited class. Includable items:
              wages, overtime regular portion, bonus, commission, holiday and
              vacation pay. Excluded: 1/3 overtime excess, true severance, tips,
              expense reimbursements, group life, 401(k) match.
            </p>
            <table className="w-full text-[11px] font-sans border-collapse">
              <thead>
                <tr className="bg-gray-50 text-left">
                  <th className="px-2 py-1.5 border border-gray-200 font-semibold">State</th>
                  <th className="px-2 py-1.5 border border-gray-200 font-semibold">Class</th>
                  <th className="px-2 py-1.5 border border-gray-200 font-semibold">Description</th>
                  <th className="px-2 py-1.5 border border-gray-200 font-semibold text-right">Audited payroll</th>
                </tr>
              </thead>
              <tbody>
                {(audit.stateExposures ?? []).map((exp, idx) => {
                  const payroll = effectivePayrollAt(idx, exp.payroll);
                  return (
                    <tr key={idx}>
                      <td className="px-2 py-1.5 border border-gray-200">
                        <TextField fieldKey={`pay-state-${idx}`} fallback={exp.state} />
                      </td>
                      <td className="px-2 py-1.5 border border-gray-200 font-mono">
                        <TextField fieldKey={`pay-code-${idx}`} fallback={exp.classCode} />
                      </td>
                      <td className="px-2 py-1.5 border border-gray-200">
                        <TextField fieldKey={`pay-desc-${idx}`} fallback={exp.description} />
                      </td>
                      <td className="px-2 py-1.5 border border-gray-200 text-right tabular-nums">
                        <InlineEdit
                          variant="number"
                          value={payroll}
                          editable={!issued}
                          format={(n) => fmtCurrency(n)}
                          min={0}
                          onCommit={(v) => {
                            setReportPayrollOverride(audit.id, idx, v);
                            bump();
                          }}
                        />
                      </td>
                    </tr>
                  );
                })}
                {(audit.stateExposures ?? []).length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-2 py-2 border border-gray-200 text-text-muted italic text-center">
                      No state exposure detail on file for this audit.
                    </td>
                  </tr>
                )}
                {(audit.stateExposures ?? []).length > 0 && (
                  <tr className="bg-gray-50 font-semibold">
                    <td colSpan={3} className="px-2 py-1.5 border border-gray-200 text-right">Total audited payroll</td>
                    <td className="px-2 py-1.5 border border-gray-200 text-right tabular-nums">
                      {fmtCurrency(
                        (audit.stateExposures ?? []).reduce(
                          (s, e, idx) => s + effectivePayrollAt(idx, e.payroll),
                          0,
                        ),
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Confirmed reclassifications — show the payroll moving between
                classes so this section agrees with §3 and the findings. */}
            {confirmedReclasses.length > 0 && (
              <div className="mt-3 text-[11px] font-sans">
                <div className="text-text-label uppercase tracking-wider mb-1">
                  Audited reclassifications
                </div>
                <ul className="space-y-1">
                  {confirmedReclasses.map((f) => (
                    <li key={f.suggestion.id} className="text-text-secondary">
                      <span className="text-primary">↳</span>{" "}
                      {f.suggestion.reclassPayroll != null
                        ? `${fmtCurrency(f.suggestion.reclassPayroll)} of payroll `
                        : "Payroll "}
                      reclassified from{" "}
                      <span className="font-mono">{f.suggestion.fromClassCode}</span> to{" "}
                      <span className="font-mono">{f.suggestion.toClassCode}</span>{" "}
                      (premium impact {fmtCurrencyDelta(f.applied)}, see findings).
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <SectionDivider />

          {/* ───────────── 5. Subcontractor schedule ───────────── */}
          {(subsConfirmed.length > 0 || subsNeedingReview.length > 0) && (
            <>
              <section className="report-section">
                <SectionHeader>Subcontractor exposure schedule</SectionHeader>
                <p className="text-[11px] text-text-secondary mb-2 font-sans">
                  Subcontractor payments included in payroll exposure per
                  Builders Mutual sub-contract rules: <strong>labor-only</strong>{" "}
                  100% of contract · <strong>labor + material (no breakout)</strong>{" "}
                  90% · <strong>mixed</strong> 50% · <strong>mobile equipment with drivers</strong> 33⅓%.
                  Subs with a current Certificate of Insurance on file are
                  excluded from exposure.
                </p>
                <table className="w-full text-[11px] font-sans border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-left">
                      <th className="px-2 py-1.5 border border-gray-200 font-semibold">Subcontractor</th>
                      <th className="px-2 py-1.5 border border-gray-200 font-semibold">COI on file</th>
                      <th className="px-2 py-1.5 border border-gray-200 font-semibold text-right">Payments</th>
                      <th className="px-2 py-1.5 border border-gray-200 font-semibold text-right">Rule %</th>
                      <th className="px-2 py-1.5 border border-gray-200 font-semibold">Class</th>
                      <th className="px-2 py-1.5 border border-gray-200 font-semibold text-right">Exposure</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...subsConfirmed, ...subsNeedingReview].map((row) => {
                      const fallbackPct = bmExposureRulePctFor(row.aiReasoningBullets);
                      const rulePct = effectiveRulePctFor(row.id, fallbackPct);
                      const exposure = row.coiOnFile === true ? 0 : (row.totalPaid * rulePct) / 100;
                      const effectivePaid = numField(`sub-paid-${row.id}`, row.totalPaid);
                      const exposureLive = row.coiOnFile === true ? 0 : (effectivePaid * rulePct) / 100;
                      void exposure;
                      return (
                        <tr key={row.id}>
                          <td className="px-2 py-1.5 border border-gray-200">
                            <TextField fieldKey={`sub-vendor-${row.id}`} fallback={row.vendor} />
                          </td>
                          <td className="px-2 py-1.5 border border-gray-200">
                            {row.coiOnFile === true ? "Yes" : "No"}
                          </td>
                          <td className="px-2 py-1.5 border border-gray-200 text-right tabular-nums">
                            <InlineEdit
                              variant="number"
                              value={effectivePaid}
                              editable={!issued}
                              format={(n) => fmtCurrency(n)}
                              min={0}
                              onCommit={(v) => {
                                setReportField(audit.id, `sub-paid-${row.id}`, String(v));
                                bump();
                              }}
                            />
                          </td>
                          <td className="px-2 py-1.5 border border-gray-200 text-right">
                            <InlineEdit
                              variant="number"
                              value={rulePct}
                              editable={!issued && row.coiOnFile !== true}
                              format={(n) => (n === 33 ? "33⅓%" : `${n}%`)}
                              min={0}
                              max={100}
                              onCommit={(v) => {
                                setReportSubRuleOverride(audit.id, row.id, v);
                                bump();
                              }}
                            />
                          </td>
                          <td className="px-2 py-1.5 border border-gray-200 font-mono">
                            <TextField
                              fieldKey={`sub-class-${row.id}`}
                              fallback={row.suggestedClassCode || row.classCode || "—"}
                            />
                          </td>
                          <td className="px-2 py-1.5 border border-gray-200 text-right tabular-nums">
                            {exposureLive === 0 ? "—" : fmtCurrency(exposureLive)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </section>
              <SectionDivider />
            </>
          )}

          {/* ───────────── 6. Audit findings & adjustments ─────────────
              Draft shows the full working view (all findings + the auditor's
              disposition). The issued statement shows only the confirmed
              adjustments — the insured doesn't need the internal review log. */}
          {!issued ? (
            <section className="report-section">
              <SectionHeader>Audit findings &amp; adjustments</SectionHeader>
              <p className="text-[11px] text-text-secondary mb-2 font-sans">
                Every item surfaced from the policy records, call, and ledgers,
                with the auditor's disposition. Only findings marked{" "}
                <strong>Confirmed</strong> are applied to the audited premium below.
              </p>
              <table className="w-full text-[11px] font-sans border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-left">
                    <th className="px-2 py-1.5 border border-gray-200 font-semibold">Finding</th>
                    <th className="px-2 py-1.5 border border-gray-200 font-semibold">Basis</th>
                    <th className="px-2 py-1.5 border border-gray-200 font-semibold text-right">Identified</th>
                    <th className="px-2 py-1.5 border border-gray-200 font-semibold">Auditor decision</th>
                    <th className="px-2 py-1.5 border border-gray-200 font-semibold text-right">Applied</th>
                  </tr>
                </thead>
                <tbody>
                  {findings.map((f) => {
                    const meta = dispositionMeta(f.status);
                    return (
                      <tr key={f.suggestion.id}>
                        <td
                          className={`px-2 py-1.5 border border-gray-200 ${f.status === "dismissed" ? "line-through text-text-muted" : ""}`}
                        >
                          {f.title}
                        </td>
                        <td className="px-2 py-1.5 border border-gray-200 text-text-secondary">
                          {findingBasis(f)}
                        </td>
                        <td className="px-2 py-1.5 border border-gray-200 text-right tabular-nums">
                          {fmtCurrency(f.aiEstimate)}
                        </td>
                        <td className={`px-2 py-1.5 border border-gray-200 ${meta.cls}`}>
                          {meta.label}
                        </td>
                        <td className="px-2 py-1.5 border border-gray-200 text-right tabular-nums">
                          {f.status === "accepted" ? fmtCurrency(f.applied) : "—"}
                        </td>
                      </tr>
                    );
                  })}
                  {findings.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-2 py-2 border border-gray-200 text-text-muted italic text-center">
                        No findings recorded for this audit.
                      </td>
                    </tr>
                  )}
                </tbody>
                {findings.length > 0 && (
                  <tfoot>
                    <tr className="bg-gray-50 font-semibold">
                      <td colSpan={2} className="px-2 py-1.5 border border-gray-200 text-right">
                        Totals
                      </td>
                      <td className="px-2 py-1.5 border border-gray-200 text-right tabular-nums">
                        {fmtCurrency(identifiedTotal)}
                      </td>
                      <td className="px-2 py-1.5 border border-gray-200 text-[10px] text-text-secondary font-normal">
                        {confirmedCount} confirmed · {dismissedCount} dismissed
                      </td>
                      <td className="px-2 py-1.5 border border-gray-200 text-right tabular-nums">
                        {fmtCurrency(confirmedTotal)}
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
              {findings.length > 0 && confirmedCount === 0 && (
                <p className="mt-2 text-[11px] text-primary font-sans">
                  No findings confirmed yet. The audited premium below reflects $0
                  in adjustments. Confirm findings in the workbench AI Review tab to
                  apply them here.
                </p>
              )}
            </section>
          ) : (
            <section className="report-section">
              <SectionHeader>Audit adjustments</SectionHeader>
              <p className="text-[11px] text-text-secondary mb-2 font-sans">
                Adjustments to the audited premium as determined by this review.
              </p>
              {confirmedFindings.length > 0 ? (
                <table className="w-full text-[11px] font-sans border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-left">
                      <th className="px-2 py-1.5 border border-gray-200 font-semibold">Adjustment</th>
                      <th className="px-2 py-1.5 border border-gray-200 font-semibold">Basis</th>
                      <th className="px-2 py-1.5 border border-gray-200 font-semibold text-right">Premium</th>
                    </tr>
                  </thead>
                  <tbody>
                    {confirmedFindings.map((f) => (
                      <tr key={f.suggestion.id}>
                        <td className="px-2 py-1.5 border border-gray-200">{f.title}</td>
                        <td className="px-2 py-1.5 border border-gray-200 text-text-secondary">
                          {findingBasis(f)}
                        </td>
                        <td className="px-2 py-1.5 border border-gray-200 text-right tabular-nums">
                          {fmtCurrencyDelta(f.applied)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-gray-50 font-semibold">
                      <td colSpan={2} className="px-2 py-1.5 border border-gray-200 text-right">
                        Total adjustments
                      </td>
                      <td className="px-2 py-1.5 border border-gray-200 text-right tabular-nums">
                        {fmtCurrencyDelta(confirmedTotal)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              ) : (
                <p className="text-[12px] font-sans text-text-secondary">
                  Audited as filed. No exposure or classification adjustments were
                  applied.
                </p>
              )}
            </section>
          )}

          <SectionDivider />

          {/* ───────────── 7. Premium reconciliation ─────────────
              Manual premium by class (the estimated premium basis) followed by a
              bridge to the final audited premium. The schedule total equals the
              "estimated premium" line by construction, so the section reconciles. */}
          <section className="report-section">
            <SectionHeader>Premium reconciliation</SectionHeader>
            <p className="text-[11px] text-text-secondary mb-2 font-sans">
              Audited manual premium by class (audited payroll × NCCI rate ÷ 100).
              The schedule total is the estimated premium; confirmed audit
              adjustments (itemized above) bridge to the final audited premium.
              Subject to experience modification, schedule rating, and state
              assessments applied at billing.
            </p>
            <table className="w-full text-[11px] font-sans border-collapse">
              <thead>
                <tr className="bg-gray-50 text-left">
                  <th className="px-2 py-1.5 border border-gray-200 font-semibold">Class</th>
                  <th className="px-2 py-1.5 border border-gray-200 font-semibold">Description</th>
                  <th className="px-2 py-1.5 border border-gray-200 font-semibold text-right">Payroll</th>
                  <th className="px-2 py-1.5 border border-gray-200 font-semibold text-right">Rate / $100</th>
                  <th className="px-2 py-1.5 border border-gray-200 font-semibold text-right">Manual premium</th>
                </tr>
              </thead>
              <tbody>
                {reconciliationRows.map((r, idx) => (
                  <tr key={idx}>
                    <td className="px-2 py-1.5 border border-gray-200 font-mono">{r.classCode}</td>
                    <td className="px-2 py-1.5 border border-gray-200">{r.description}</td>
                    <td className="px-2 py-1.5 border border-gray-200 text-right tabular-nums">
                      {fmtCurrency(r.payroll)}
                    </td>
                    <td className="px-2 py-1.5 border border-gray-200 text-right tabular-nums">
                      <InlineEdit
                        variant="number"
                        value={r.rate}
                        editable={!issued}
                        format={(n) => `$${n.toFixed(2)}`}
                        min={0}
                        step={0.01}
                        onCommit={(v) => {
                          setReportField(audit.id, `recon-rate-${idx}`, String(v));
                          bump();
                        }}
                      />
                    </td>
                    <td className="px-2 py-1.5 border border-gray-200 text-right tabular-nums">
                      {fmtCurrency(r.manualPremium)}
                    </td>
                  </tr>
                ))}
                {reconciliationRows.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-2 py-2 border border-gray-200 text-text-muted italic text-center">
                      No state exposure detail on file for this audit.
                    </td>
                  </tr>
                )}
                {reconciliationRows.length > 0 && (
                  <tr className="bg-gray-50 font-semibold">
                    <td colSpan={4} className="px-2 py-1.5 border border-gray-200 text-right">
                      Estimated manual premium
                    </td>
                    <td className="px-2 py-1.5 border border-gray-200 text-right tabular-nums">
                      {fmtCurrency(estimatedPremium)}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            <table className="w-full font-sans text-[12px] mt-4 border-y border-gray-200">
              <tbody>
                <CoverRow
                  label="Estimated premium (at policy issue)"
                  value={fmtCurrency(estimatedPremium)}
                />
                {!issued && (
                  <CoverRow
                    label={`Findings identified (${identifiedCount})`}
                    value={fmtCurrencyDelta(identifiedTotal)}
                  />
                )}
                <CoverRow
                  label={`Audited adjustments confirmed (${confirmedCount})`}
                  value={fmtCurrencyDelta(confirmedTotal)}
                  emphasis
                />
                <CoverRow
                  label={
                    auditedDelta >= 0
                      ? "Additional premium owed"
                      : "Return premium owed to insured"
                  }
                  value={fmtCurrency(Math.abs(auditedDelta))}
                  emphasis
                />
                <CoverRow
                  label="Final audited premium"
                  value={fmtCurrency(auditedPremium)}
                  emphasis
                />
              </tbody>
            </table>
          </section>

          <SectionDivider />

          {/* ───────────── 7. Auditor's notes ───────────── */}
          <section className="report-section">
            <SectionHeader>Auditor's notes</SectionHeader>
            <p className="text-[11px] text-text-secondary mb-2 font-sans">
              Narrative for material changes: class-code reclassifications, sub
              inclusions, officer payroll caps, and any findings the insured may
              find unexpected.
            </p>
            {issued ? (
              <div className="text-[12px] font-sans whitespace-pre-wrap p-3 border border-gray-200 rounded bg-gray-50 min-h-[100px]">
                {notes || (
                  <span className="text-text-muted italic">
                    No auditor notes were recorded for this audit.
                  </span>
                )}
              </div>
            ) : (
              <textarea
                className="w-full text-[12px] font-sans p-3 border border-gray-300 rounded min-h-[110px] focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary no-print"
                placeholder={`e.g. "Steel erection crew (3 FTE) reclassified from 5403 Carpentry to 5040 Iron Erection per NCCI Scopes Manual class 5040, supported by call transcript at 14:32 and payroll register Q3 2025."`}
                value={notes}
                onChange={(e) => handleNotesChange(e.target.value)}
              />
            )}
            {/* Print-visible mirror of notes since the textarea doesn't print. */}
            {!issued && notes && (
              <div className="print:block hidden text-[12px] font-sans whitespace-pre-wrap mt-2 p-3 border border-gray-200 rounded bg-gray-50">
                {notes}
              </div>
            )}
          </section>

          <SectionDivider />

          {/* ───────────── 8. Attestation / certification ───────────── */}
          <section className="report-section">
            <SectionHeader>Auditor certification</SectionHeader>
            <p className="text-[12px] font-sans leading-relaxed mb-4">
              <InlineEdit
                variant="multiline"
                value={field(
                  "certificationText",
                  "I certify that this premium audit was conducted in accordance with the NCCI Basic Manual rules and state-approved rates in effect during the audit window, and that the audited exposures and class codes shown above are supported by the records examined.",
                )}
                editable={!issued}
                onCommit={(v) => {
                  setReportField(audit.id, "certificationText", v);
                  bump();
                }}
              />
            </p>
            <table className="w-full font-sans text-[12px]">
              <tbody>
                <tr>
                  <td className="py-2 pr-6 align-bottom w-1/2 border-b border-gray-400">
                    {auditorName}
                  </td>
                  <td className="py-2 pr-2 align-bottom w-1/2 border-b border-gray-400">
                    {issued ? fmtDate(issuedAt!) : fmtDate(completionDate)}
                  </td>
                </tr>
                <tr>
                  <td className="py-1 pr-6 text-[10px] text-text-secondary uppercase tracking-wider">
                    Auditor signature
                  </td>
                  <td className="py-1 pr-2 text-[10px] text-text-secondary uppercase tracking-wider">
                    Date
                  </td>
                </tr>
              </tbody>
            </table>
          </section>

          <SectionDivider />

          {/* ───────────── 9. Dispute rights notice ───────────── */}
          <section className="report-section">
            <SectionHeader>Your right to dispute</SectionHeader>
            <p className="text-[12px] font-sans leading-relaxed mb-2">
              <InlineEdit
                variant="multiline"
                value={field(
                  "disputeText",
                  "You have 15 calendar days from the Issue Date (shown in the cover block above) to resolve your audit. If you believe that the Final Audit Statement contains incorrect exposures, email the Premium Audit Department at audits@bmico.com and provide documentation to support your questions. Documentation must be in the form of original documents and you must include your policy number. Summaries will not be accepted.",
                )}
                editable={!issued}
                onCommit={(v) => {
                  setReportField(audit.id, "disputeText", v);
                  bump();
                }}
              />
            </p>
            {isNC && (
              <p className="text-[11px] text-text-secondary font-sans italic">
                Under North Carolina Rate Bureau (NCRB) Basic Manual Rule 6,
                if Builders Mutual is unable to resolve your dispute directly,
                you may escalate to the NCRB Dispute Resolution and Appeals
                Process. Contact information is available at ncrb.org.
              </p>
            )}
          </section>

          {/* ───────────── 10. Footer boilerplate ───────────── */}
          <div className="mt-8 pt-4 border-t border-gray-300 text-[10px] text-text-secondary font-sans leading-relaxed">
            Subject to NCCI Basic Manual rules and state-approved rates.
            Builders Mutual Insurance Company · Premium Audit Department ·
            audits@bmico.com · buildersmutual.com · Policy {policy.policyNumber}{" "}
            · Audit ID {audit.id}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Small subcomponents kept local — no value in lifting these out.
// ---------------------------------------------------------------------------

function CoverRow({
  label,
  value,
  emphasis,
}: {
  label: string;
  value: string;
  emphasis?: boolean;
}) {
  return (
    <tr>
      <td className="py-1.5 pr-4 text-text-secondary border-b border-gray-100 w-1/2">
        {label}
      </td>
      <td
        className={`py-1.5 pr-2 border-b border-gray-100 ${emphasis ? "font-semibold text-text-primary" : "text-text-primary"}`}
      >
        {value}
      </td>
    </tr>
  );
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-[15px] font-bold tracking-tight font-sans mb-2 text-text-primary">
      {children}
    </h2>
  );
}

function SectionDivider() {
  return <div className="h-px bg-gray-200 my-6 print:my-4" aria-hidden />;
}
