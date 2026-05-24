import { useMemo, useState } from "react";
import { AISuggestion, Audit, Document, DocumentType } from "../types";
import QuoteInsightCard from "./QuoteInsightCard";
import DocumentUploadModal from "./DocumentUploadModal";
import PayrollIntegrationModal from "./PayrollIntegrationModal";
import { uploadDocument, processDocument, uploadMeetingRecording, connectPayrollSystem } from "../services/mockDataService";

type WorkItemStatus = "DONE" | "IN_PROGRESS" | "NEEDS_INPUT";

function StatusPill({ status }: { status: WorkItemStatus }) {
  const classes =
    status === "DONE"
      ? "bg-accent-success/10 text-accent-success border-accent-success/20"
      : status === "IN_PROGRESS"
        ? "bg-primary/10 text-primary border-primary/20"
        : "bg-accent-warning/10 text-accent-warning border-accent-warning/20";

  const label =
    status === "DONE" ? "Done" : status === "IN_PROGRESS" ? "In progress" : "Needs input";

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-caption font-medium border ${classes}`}>
      {label}
    </span>
  );
}

function EvidencePill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-caption font-medium bg-gray-100 text-text-muted border border-gray-200">
      {children}
    </span>
  );
}

export default function AiAgentWorklogCard({
  audit,
  documents,
  suggestions,
  onOpenCallSummary,
  onDocumentsUpdate,
}: {
  audit: Audit;
  documents: Document[];
  suggestions: AISuggestion[];
  onOpenCallSummary: () => void;
  onDocumentsUpdate?: () => void;
}) {
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadDocumentType, setUploadDocumentType] = useState<DocumentType | null>(null);
  const [payrollIntegrationModalOpen, setPayrollIntegrationModalOpen] = useState(false);
  const byType = useMemo(() => {
    const map = new Map<Document["type"], Document[]>();
    for (const doc of documents) {
      map.set(doc.type, [...(map.get(doc.type) ?? []), doc]);
    }
    return map;
  }, [documents]);

  const payrollDoc = (byType.get("PAYROLL") ?? [])[0];
  const subsDoc = (byType.get("SUBS") ?? [])[0];
  const coiDoc = (byType.get("COI") ?? [])[0];
  const meetingRecordingDoc = (byType.get("MEETING_RECORDING") ?? [])[0];

  const hasClaimsMismatch = suggestions.some((s) => s.category === "CLAIMS_MISMATCH");
  const claimIdsReferenced = new Set(
    suggestions.flatMap((s) => s.claimIdsReferenced ?? [])
  );
  const manualRefsCount = suggestions.reduce((sum, s) => sum + (s.manualRefs?.length ?? 0), 0);

  const payrollStatus: WorkItemStatus =
    payrollDoc?.status === "PARSED"
      ? "DONE"
      : payrollDoc?.status === "RECEIVED"
        ? "IN_PROGRESS"
        : "NEEDS_INPUT";

  const subsStatus: WorkItemStatus =
    subsDoc?.status === "PARSED"
      ? "DONE"
      : subsDoc?.status === "RECEIVED"
        ? "IN_PROGRESS"
        : "NEEDS_INPUT";

  const coiStatus: WorkItemStatus =
    coiDoc?.status === "PARSED"
      ? "DONE"
      : coiDoc?.status === "RECEIVED"
        ? "IN_PROGRESS"
        : "NEEDS_INPUT";

  // Transcript status: DONE if meeting recording is parsed, NEEDS_INPUT if audit is in progress but no recording, otherwise IN_PROGRESS
  const transcriptStatus: WorkItemStatus =
    meetingRecordingDoc?.status === "PARSED"
      ? "DONE"
      : audit.status === "IN_PROGRESS" && !meetingRecordingDoc
      ? "NEEDS_INPUT"
      : "IN_PROGRESS";

  const claimsStatus: WorkItemStatus = hasClaimsMismatch ? "DONE" : "DONE";

  const handleUploadClick = (documentType: DocumentType) => {
    // For payroll, show integration modal instead of direct upload
    if (documentType === "PAYROLL") {
      setPayrollIntegrationModalOpen(true);
    } else {
      setUploadDocumentType(documentType);
      setUploadModalOpen(true);
    }
  };

  const handlePayrollIntegration = (systemName: string) => {
    try {
      connectPayrollSystem(audit.id, systemName);
      if (onDocumentsUpdate) {
        onDocumentsUpdate();
      }
    } catch (error) {
      console.error("Error connecting payroll system:", error);
    }
  };

  const handlePayrollManualUpload = () => {
    setUploadDocumentType("PAYROLL");
    setUploadModalOpen(true);
  };

  const handleUpload = async (fileOrLink: File | string) => {
    if (!uploadDocumentType) return;

    try {
      // Use uploadMeetingRecording for meeting recordings to ensure sync
      if (uploadDocumentType === "MEETING_RECORDING") {
        uploadMeetingRecording(audit.id, fileOrLink);
        if (onDocumentsUpdate) {
          // Delay to allow processing to complete
          setTimeout(() => {
            onDocumentsUpdate();
          }, 2000);
        }
      } else {
        const doc = uploadDocument(audit.id, uploadDocumentType, fileOrLink);
        
        // Simulate processing delay
        setTimeout(() => {
          processDocument(doc.id);
          if (onDocumentsUpdate) {
            onDocumentsUpdate();
          }
        }, 1000);
      }
    } catch (error) {
      console.error("Error uploading document:", error);
    }
  };

  const getUploadButton = (documentType: DocumentType, label: string) => {
    return (
      <button
        onClick={() => handleUploadClick(documentType)}
        className="inline-flex items-center px-2 py-0.5 rounded-full text-caption font-medium bg-primary/10 text-primary border border-primary/30 hover:bg-primary/20 transition-colors"
      >
        <svg
          className="w-3 h-3 mr-1"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
          />
        </svg>
        {label}
      </button>
    );
  };

  return (
    <QuoteInsightCard title="AI Agent Worklog (What the agent did)">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-body font-semibold text-text-primary">
              Parsed & cleaned payroll data
            </p>
            <p className="text-caption text-text-muted">
              Normalized job titles, de-duplicated employees, and mapped payroll buckets to class-code
              exposure.
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <EvidencePill>Source: {payrollDoc?.name ?? "Payroll export"}</EvidencePill>
              {payrollDoc?.status && <EvidencePill>Doc status: {payrollDoc.status}</EvidencePill>}
              {payrollStatus === "NEEDS_INPUT" && getUploadButton("PAYROLL", "Upload Payroll")}
            </div>
          </div>
          <StatusPill status={payrollStatus} />
        </div>

        <div className="h-px bg-gray-100" />

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-body font-semibold text-text-primary">
              Interpreted subcontractor COIs & uninsured exposure
            </p>
            <p className="text-caption text-text-muted">
              Checked certificates on file, flagged gaps, and quantified potential uninsured
              subcontractor exposure.
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <EvidencePill>COI status: {coiDoc?.status ?? "MISSING"}</EvidencePill>
              <EvidencePill>COIs missing: {audit.subcontractorCoisMissing ?? 0}</EvidencePill>
              {coiStatus === "NEEDS_INPUT" && getUploadButton("COI", "Upload COIs")}
            </div>
          </div>
          <StatusPill status={coiStatus} />
        </div>

        <div className="h-px bg-gray-100" />

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-body font-semibold text-text-primary">
              Parsed subcontractor ledger & reconciled payments
            </p>
            <p className="text-caption text-text-muted">
              Identified subcontractor payments and matched them against COIs and coverage rules.
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <EvidencePill>Source: {subsDoc?.name ?? "Subcontractor ledger"}</EvidencePill>
              {subsDoc?.status && <EvidencePill>Doc status: {subsDoc.status}</EvidencePill>}
              {manualRefsCount > 0 && <EvidencePill>Manual cites: {manualRefsCount}</EvidencePill>}
              {subsStatus === "NEEDS_INPUT" && getUploadButton("SUBS", "Upload Ledger")}
            </div>
          </div>
          <StatusPill status={subsStatus} />
        </div>

        <div className="h-px bg-gray-100" />

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-body font-semibold text-text-primary">
              Cross-checked claims vs. classification
            </p>
            <p className="text-caption text-text-muted">
              Used injury descriptions and job titles to detect signals inconsistent with reported
              class codes.
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <EvidencePill>Claims referenced: {claimIdsReferenced.size}</EvidencePill>
              <EvidencePill>
                Result: {hasClaimsMismatch ? "Discrepancy detected" : "No mismatch detected"}
              </EvidencePill>
            </div>
          </div>
          <StatusPill status={claimsStatus} />
        </div>

        <div className="h-px bg-gray-100" />

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-body font-semibold text-text-primary">
              Analyzed call transcript for new insights
            </p>
            <p className="text-caption text-text-muted">
              Extracted operational changes, subcontractor practices, and role duties that impact
              classification and exposure.
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button
                onClick={onOpenCallSummary}
                className="inline-flex items-center px-2 py-0.5 rounded-full text-caption font-medium bg-white text-primary border border-primary/30 hover:bg-primary/5 transition-colors"
              >
                Open call summary
              </button>
              <EvidencePill>Insights extracted: {Math.min(3, suggestions.length)}</EvidencePill>
              {transcriptStatus === "NEEDS_INPUT" && getUploadButton("MEETING_RECORDING", "Upload Recording")}
            </div>
          </div>
          <StatusPill status={transcriptStatus} />
        </div>
      </div>

      {uploadDocumentType && (
        <DocumentUploadModal
          isOpen={uploadModalOpen}
          onClose={() => {
            setUploadModalOpen(false);
            setUploadDocumentType(null);
          }}
          documentType={uploadDocumentType}
          onUpload={handleUpload}
          allowLinkUpload={uploadDocumentType === "COI" || uploadDocumentType === "MEETING_RECORDING"}
          acceptFileTypes={
            uploadDocumentType === "MEETING_RECORDING"
              ? "audio/*,video/*,.mp4,.mp3,.wav,.m4a"
              : ".pdf,.csv,.xlsx,.xls"
          }
        />
      )}

      <PayrollIntegrationModal
        isOpen={payrollIntegrationModalOpen}
        onClose={() => setPayrollIntegrationModalOpen(false)}
        onIntegrationComplete={handlePayrollIntegration}
        onManualUpload={handlePayrollManualUpload}
      />
    </QuoteInsightCard>
  );
}

