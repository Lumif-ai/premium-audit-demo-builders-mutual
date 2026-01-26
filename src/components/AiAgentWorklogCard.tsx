import { useMemo } from "react";
import { AISuggestion, Audit, Document } from "../types";
import QuoteInsightCard from "./QuoteInsightCard";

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
}: {
  audit: Audit;
  documents: Document[];
  suggestions: AISuggestion[];
  onOpenCallSummary: () => void;
}) {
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

  // For the demo, treat transcript analysis as “done” once the virtual audit is underway/reviewed.
  const transcriptStatus: WorkItemStatus =
    audit.type === "VIRTUAL" && audit.status !== "NOT_STARTED" ? "DONE" : "IN_PROGRESS";

  const claimsStatus: WorkItemStatus = hasClaimsMismatch ? "DONE" : "DONE";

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
            </div>
          </div>
          <StatusPill status={transcriptStatus} />
        </div>
      </div>
    </QuoteInsightCard>
  );
}

