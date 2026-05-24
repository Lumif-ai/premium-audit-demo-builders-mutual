import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import AuditTimeline from "../components/AuditTimeline";
import Badge from "../components/Badge";
import AiAgentWorklogCard from "../components/AiAgentWorklogCard";
import AiExecutiveReportCard from "../components/AiExecutiveReportCard";
import MeetingRecordingUpload from "../components/MeetingRecordingUpload";
import {
  getAuditById,
  getPolicyById,
  getDocumentsByAuditId,
  getAISuggestionsByAuditId,
  uploadMeetingRecording,
} from "../services/mockDataService";

export default function AuditOverview() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [refreshKey, setRefreshKey] = useState(0);

  // refreshKey is used to force re-render and re-fetch data after uploads
  const audit = id ? getAuditById(id) : undefined;
  const policy = audit ? getPolicyById(audit.policyId) : undefined;
  const documents = audit ? getDocumentsByAuditId(audit.id) : [];
  const suggestions = audit ? getAISuggestionsByAuditId(audit.id) : [];

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  // Get review step status for polling
  const reviewStepStatus = audit?.steps.find((step) => step.label === "Audit under review")?.status;

  // Poll for status updates when findings are being generated
  useEffect(() => {
    if (!audit || reviewStepStatus !== "CURRENT") return;
    
    // Poll every second to check if review is complete
    const interval = setInterval(() => {
      setRefreshKey((prev) => prev + 1);
    }, 1000);
    
    // Clear interval after 6 seconds (5 seconds for completion + 1 second buffer)
    const timeout = setTimeout(() => {
      clearInterval(interval);
    }, 6000);
    
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [audit?.id, reviewStepStatus]);

  const handleRecordingUpload = async (fileOrLink: File | string) => {
    if (!audit) return;
    
    try {
      uploadMeetingRecording(audit.id, fileOrLink);
      // Refresh immediately to update timeline and hide meeting recording section
      handleRefresh();
      // Delay another refresh to allow processing and findings generation
      setTimeout(() => {
        handleRefresh();
      }, 2500);
    } catch (error) {
      console.error("Error uploading meeting recording:", error);
    }
  };

  if (!audit || !policy) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Audit not found</p>
      </div>
    );
  }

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

  const premiumIdentified = audit.premiumIncreaseIdentified ?? 0;
  const aiFindingsCount = suggestions.length;
  const claimsReferencedCount = new Set(
    suggestions.flatMap((s) => s.claimIdsReferenced ?? [])
  ).size;
  const docsParsedCount = documents.filter((d) => d.status === "PARSED").length;

  // Check if audit is currently generating findings (loading state)
  const isGeneratingFindings = audit.steps.some(
    (step) => step.label === "Audit under review" && step.status === "CURRENT"
  );

  // Check if audit has findings (completed or under review)
  // Note: suggestions may exist even when step is CURRENT (during generation)
  const hasFindings =
    audit.status === "COMPLETED" ||
    audit.steps.some((step) => step.label === "Audit under review" && step.status === "DONE") ||
    (suggestions.length > 0 && !isGeneratingFindings) ||
    (audit.premiumIncreaseIdentified !== undefined &&
     audit.premiumIncreaseIdentified > 0 &&
     !isGeneratingFindings) ||
    (audit.misclassifiedWorkers !== undefined && audit.misclassifiedWorkers > 0 && !isGeneratingFindings) ||
    (audit.subcontractorCoisMissing !== undefined && audit.subcontractorCoisMissing > 0 && !isGeneratingFindings);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-h1 text-text-primary font-semibold">Policy Audit Overview</h1>
        <p className="mt-1 text-body text-text-muted">
          AI-native executive audit summary, findings, and evidence
        </p>
      </div>

      {/* KPI Strip - Only show when audit has findings */}
      {hasFindings && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p className="text-caption text-text-muted">Additional Premium Identified</p>
          <p className="text-h2 font-bold text-accent-warning mt-1">
            +{formatCurrency(premiumIdentified)}
          </p>
          <p className="text-caption text-text-muted mt-1">Audit-level identified premium</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p className="text-caption text-text-muted">AI Findings</p>
          <p className="text-h2 font-bold text-text-primary mt-1">{aiFindingsCount}</p>
          <p className="text-caption text-text-muted mt-1">Evidence-backed adjustments</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p className="text-caption text-text-muted">Claims Referenced</p>
          <p className="text-h2 font-bold text-text-primary mt-1">{claimsReferencedCount}</p>
          <p className="text-caption text-text-muted mt-1">Signals vs. classification</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p className="text-caption text-text-muted">Misclassified Workers</p>
          <p className="text-h2 font-bold text-text-primary mt-1">
            {audit.misclassifiedWorkers ?? 0}
          </p>
          <p className="text-caption text-text-muted mt-1">From payroll + transcript</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p className="text-caption text-text-muted">Docs Parsed</p>
          <p className="text-h2 font-bold text-text-primary mt-1">{docsParsedCount}</p>
          <p className="text-caption text-text-muted mt-1">
            Payroll, tax, subcontractors, COIs
          </p>
        </div>
      </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Policy Summary Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-h2 text-text-primary font-semibold mb-4">Policy Summary</h2>
          <dl className="space-y-3">
            <div>
              <dt className="text-body font-medium text-text-label">Policy Name</dt>
              <dd className="mt-1 text-body text-text-primary">{policy.name}</dd>
            </div>
            <div>
              <dt className="text-body font-medium text-text-label">Policy Number</dt>
              <dd className="mt-1 text-body text-text-primary">{policy.policyNumber}</dd>
            </div>
            <div>
              <dt className="text-body font-medium text-text-label">Written Premium</dt>
              <dd className="mt-1 text-body text-text-primary">{formatCurrency(policy.writtenPremium)}</dd>
            </div>
            <div>
              <dt className="text-body font-medium text-text-label">Class Codes</dt>
              <dd className="mt-1 text-body text-text-primary">{policy.classCodes.join(", ")}</dd>
            </div>
            <div>
              <dt className="text-body font-medium text-text-label">Broker</dt>
              <dd className="mt-1 text-body text-text-primary">{policy.broker}</dd>
            </div>
            <div>
              <dt className="text-body font-medium text-text-label">Industry</dt>
              <dd className="mt-1 text-body text-text-primary">{policy.industry}</dd>
            </div>
            <div>
              <dt className="text-body font-medium text-text-label">Primary State</dt>
              <dd className="mt-1 text-body text-text-primary">{policy.primaryState}</dd>
            </div>
            {policy.additionalStates && policy.additionalStates.length > 0 && (
              <div>
                <dt className="text-body font-medium text-text-label">Additional States</dt>
                <dd className="mt-1 text-body text-text-primary">
                  {policy.additionalStates.join(", ")}
                </dd>
              </div>
            )}
          </dl>
        </div>

        {/* Audit Info Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-h2 text-text-primary font-semibold mb-4">Audit Information</h2>
          <dl className="space-y-3">
            <div>
              <dt className="text-body font-medium text-text-label">Audit Type</dt>
              <dd className="mt-1 text-body text-text-primary">{audit.type.replace("_", " ")}</dd>
            </div>
            <div>
              <dt className="text-body font-medium text-text-label">Status</dt>
              <dd className="mt-1">
                <Badge>{audit.status.replace("_", " ")}</Badge>
              </dd>
            </div>
            <div>
              <dt className="text-body font-medium text-text-label">Assigned Auditor</dt>
              <dd className="mt-1 text-body text-text-primary">{audit.assignedAuditor}</dd>
            </div>
            <div>
              <dt className="text-body font-medium text-text-label">Predicted Change</dt>
              <dd className="mt-1 text-body text-text-primary">+{audit.predictedChangePercent}%</dd>
            </div>
            <div>
              <dt className="text-body font-medium text-text-label">Due Date</dt>
              <dd className="mt-1 text-body text-text-primary">{formatDate(audit.dueDate)}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* AI Executive Report + Worklog */}
      {(audit.status === "IN_PROGRESS" || audit.status === "COMPLETED") && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {isGeneratingFindings ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-h2 text-text-primary font-semibold mb-4">AI Executive Audit Report</h2>
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <div className="mb-4">
                    <svg
                      className="w-16 h-16 mx-auto text-primary animate-spin"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                      />
                    </svg>
                  </div>
                  <p className="text-body text-primary font-medium mb-2">
                    Generating Executive Summary
                  </p>
                  <p className="text-caption text-text-muted max-w-sm">
                    AI is analyzing all documents and generating comprehensive audit findings...
                  </p>
                </div>
              </div>
            </div>
          ) : hasFindings ? (
            <AiExecutiveReportCard policy={policy} audit={audit} suggestions={suggestions} />
          ) : (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-h2 text-text-primary font-semibold mb-4">AI Executive Audit Report</h2>
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <div className="mb-4">
                    <svg
                      className="w-16 h-16 mx-auto text-gray-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  </div>
                  <p className="text-body text-text-muted font-medium mb-2">
                    Executive Summary Pending
                  </p>
                  <p className="text-caption text-text-muted max-w-sm">
                    The AI executive summary will be generated and displayed here once the audit review is completed.
                  </p>
                </div>
              </div>
            </div>
          )}
          <AiAgentWorklogCard
            key={refreshKey}
            audit={audit}
            documents={documents}
            suggestions={suggestions}
            onOpenCallSummary={() => navigate(`/audit/${audit.id}/call`)}
            onDocumentsUpdate={handleRefresh}
          />
        </div>
      )}

      {/* Meeting Recording Upload - Show for IN_PROGRESS audits only if virtual audit not scheduled */}
      {audit.status === "IN_PROGRESS" && 
       !audit.steps.some((step) => step.label === "Virtual audit scheduled" && step.status === "DONE") && (
        <MeetingRecordingUpload
          key={refreshKey}
          auditId={audit.id}
          onUploadComplete={handleRecordingUpload}
          onMeetingScheduled={handleRefresh}
        />
      )}

      {/* Multi-State Exposure Segregation */}
      {audit.stateExposures && audit.stateExposures.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-h2 text-text-primary font-semibold mb-4">
            Multi-State Exposure Segregation
          </h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                    State
                  </th>
                  <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                    Class Code
                  </th>
                  <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-3 text-right text-caption font-medium text-text-muted uppercase tracking-wider">
                    Payroll
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {audit.stateExposures.map((exposure, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-body font-medium text-text-primary">
                      {exposure.state}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-body text-text-muted">
                      {exposure.classCode}
                    </td>
                    <td className="px-6 py-4 text-body text-text-muted">
                      {exposure.description}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-body text-text-primary text-right font-medium">
                      {formatCurrency(exposure.payroll)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-gray-50">
                <tr>
                  <td colSpan={3} className="px-6 py-4 text-body font-semibold text-text-primary text-right">
                    Total Payroll:
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-body font-bold text-text-primary text-right">
                    {formatCurrency(
                      audit.stateExposures.reduce((sum, exp) => sum + exp.payroll, 0)
                    )}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* Timeline */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-h2 text-text-primary font-semibold mb-4">Audit Timeline</h2>
        <AuditTimeline steps={audit.steps} />
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <button
          onClick={() => navigate(`/audit/${audit.id}/workbench`)}
          className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-hover font-medium text-body transition-colors"
        >
          Open Audit Workbench
        </button>
        <button
          onClick={() => navigate(`/audit/${audit.id}/call`)}
          className="px-4 py-2 bg-white border border-gray-200 text-text-primary rounded-md hover:bg-gray-50 font-medium text-body transition-colors"
        >
          View Call Summary
        </button>
      </div>
    </div>
  );
}
