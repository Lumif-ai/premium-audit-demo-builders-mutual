import { useEffect, useMemo, useState } from "react";
import type {
  AISuggestion,
  Audit,
  DisbursementReport,
  Policy,
  RowMoveRecord,
} from "../types";
import { buildAuditPacketCsv, triggerCsvDownload } from "../utils/csvExport";

interface ExportFindingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  audit: Audit;
  policy: Policy;
  suggestions: AISuggestion[];
  acceptedIds?: Set<string>;
  editedTitles?: Map<string, string>;
  enteredImpacts?: Map<string, number>;
  disbursementReport?: DisbursementReport | null;
  subMoves?: Map<string, RowMoveRecord>;
  identifiedTotal?: number;
  confirmedTotal?: number;
}

const currency = (n: number): string =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

// Pass K.6 — CSV-only audit packet export. Replaces the prior HTML/print
// packet. Includes a compact preview of what will be exported so the auditor
// can sanity-check before saving.
export default function ExportFindingsModal({
  isOpen,
  onClose,
  audit,
  policy,
  suggestions,
  acceptedIds,
  editedTitles,
  enteredImpacts,
  disbursementReport,
  subMoves,
  identifiedTotal,
  confirmedTotal,
}: ExportFindingsModalProps) {
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setDownloaded(false);
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);

  const accepted = acceptedIds ?? new Set<string>();

  const csvResult = useMemo(() => {
    if (!isOpen) return null;
    return buildAuditPacketCsv({
      audit,
      policy,
      suggestions,
      acceptedIds: accepted,
      editedTitles,
      enteredImpacts,
      disbursementReport: disbursementReport ?? null,
      subMoves,
    });
  }, [isOpen, audit, policy, suggestions, accepted, editedTitles, enteredImpacts, disbursementReport, subMoves]);

  if (!isOpen) return null;

  const acceptedCount = suggestions.filter((s) => accepted.has(s.id)).length;
  const pendingCount = suggestions.length - acceptedCount;

  const confirmedSubs = disbursementReport?.buckets.confirmedSubs.rows.length ?? 0;
  const needsReview = disbursementReport?.buckets.needsReview.rows.length ?? 0;
  const likelyNot = disbursementReport?.buckets.likelyNotASub.rows.length ?? 0;
  const subMoveCount = subMoves?.size ?? 0;

  // Lightweight preview: first 3 finding rows + first 3 sub rows so the auditor
  // sees a sample without overwhelming the modal.
  const previewSuggestions = suggestions.slice(0, 3);
  const previewSubs: { vendor: string; bucket: string; amount: number }[] = [];
  if (disbursementReport) {
    disbursementReport.buckets.confirmedSubs.rows.slice(0, 1).forEach((r) =>
      previewSubs.push({ vendor: r.vendor, bucket: "AI Confirmed", amount: r.totalPaid }),
    );
    disbursementReport.buckets.needsReview.rows.slice(0, 1).forEach((r) =>
      previewSubs.push({ vendor: r.vendor, bucket: "Needs Review", amount: r.totalPaid }),
    );
    disbursementReport.buckets.likelyNotASub.rows.slice(0, 1).forEach((r) =>
      previewSubs.push({ vendor: r.vendor, bucket: "Likely Not A Sub", amount: r.totalPaid }),
    );
  }

  const handleDownload = () => {
    if (!csvResult) return;
    triggerCsvDownload(csvResult.csv, csvResult.filename);
    setDownloaded(true);
  };

  const handleBackdrop = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 animate-[fadeIn_200ms_ease-out]"
      onClick={handleBackdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-findings-title"
    >
      <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-gray-100">
          <div className="min-w-0">
            <h2 id="export-findings-title" className="text-h3 font-semibold text-text-primary">
              Export audit findings
            </h2>
            <p className="text-caption text-text-secondary mt-0.5 truncate">
              {policy.name} · {policy.policyNumber} · Full workbench dump (CSV)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex-shrink-0 text-text-label hover:text-text-primary transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 px-6 py-5 space-y-5">
          {/* Summary block */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <SummaryTile label="Written premium" value={currency(policy.writtenPremium)} />
            <SummaryTile
              label="AI identified (ceiling)"
              value={`+${currency(identifiedTotal ?? 0)}`}
              tone="primary"
            />
            <SummaryTile
              label="Confirmed by auditor"
              value={`+${currency(confirmedTotal ?? 0)}`}
              tone="success"
            />
            <SummaryTile
              label="Final premium (so far)"
              value={currency(policy.writtenPremium + (confirmedTotal ?? 0))}
              tone="emphasis"
            />
          </div>

          {/* What's included */}
          <div>
            <div className="text-caption text-text-label uppercase tracking-wider mb-2">
              What's in the CSV
            </div>
            <ul className="space-y-1.5 text-caption text-text-primary">
              <li className="flex items-center justify-between">
                <span>AI Review findings</span>
                <span className="tabular-nums text-text-secondary">
                  {suggestions.length} ({acceptedCount} accepted · {pendingCount} pending)
                </span>
              </li>
              {disbursementReport ? (
                <>
                  <li className="flex items-center justify-between">
                    <span>Subcontractors — AI Confirmed</span>
                    <span className="tabular-nums text-text-secondary">{confirmedSubs}</span>
                  </li>
                  <li className="flex items-center justify-between">
                    <span>Subcontractors — Needs Review</span>
                    <span className="tabular-nums text-text-secondary">{needsReview}</span>
                  </li>
                  <li className="flex items-center justify-between">
                    <span>Subcontractors — Likely Not A Sub</span>
                    <span className="tabular-nums text-text-secondary">{likelyNot}</span>
                  </li>
                  {subMoveCount > 0 && (
                    <li className="flex items-center justify-between text-text-secondary italic">
                      <span>Auditor overrides recorded</span>
                      <span className="tabular-nums">{subMoveCount}</span>
                    </li>
                  )}
                </>
              ) : (
                <li className="text-text-muted italic">No subcontractor disbursement data for this audit.</li>
              )}
              <li className="flex items-center justify-between pt-1.5 border-t border-gray-100 mt-1.5 font-medium">
                <span>Total rows</span>
                <span className="tabular-nums text-text-primary">{csvResult?.rowCounts.total ?? 0}</span>
              </li>
            </ul>
          </div>

          {/* Preview */}
          <div>
            <div className="text-caption text-text-label uppercase tracking-wider mb-2">
              Sample rows
            </div>
            <div className="border border-gray-200 rounded-lg overflow-hidden text-[12px]">
              <table className="w-full">
                <thead className="bg-gray-50 text-text-label">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium">Section</th>
                    <th className="px-3 py-2 text-left font-medium">Title / Vendor</th>
                    <th className="px-3 py-2 text-left font-medium">Status</th>
                    <th className="px-3 py-2 text-right font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-text-primary">
                  {previewSuggestions.map((s) => {
                    const isAccepted = accepted.has(s.id);
                    const finalAmount =
                      isAccepted && enteredImpacts?.get(s.id)
                        ? enteredImpacts.get(s.id)!
                        : s.suggestedImpact ?? s.impactDelta ?? 0;
                    return (
                      <tr key={s.id}>
                        <td className="px-3 py-2 text-text-muted">AI Review</td>
                        <td className="px-3 py-2 truncate max-w-[260px]">
                          {editedTitles?.get(s.id) ?? s.title}
                        </td>
                        <td className="px-3 py-2">
                          <span
                            className={`text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded ${
                              isAccepted
                                ? "bg-accent-success/10 text-accent-success"
                                : "bg-gray-100 text-text-muted"
                            }`}
                          >
                            {isAccepted ? "Accepted" : "Pending"}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-right tabular-nums text-primary font-medium">
                          {currency(finalAmount)}
                        </td>
                      </tr>
                    );
                  })}
                  {previewSubs.map((row, idx) => (
                    <tr key={`sub-${idx}`}>
                      <td className="px-3 py-2 text-text-muted">Subcontractor</td>
                      <td className="px-3 py-2 truncate max-w-[260px]">{row.vendor}</td>
                      <td className="px-3 py-2">
                        <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-gray-100 text-text-muted">
                          {row.bucket}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums">
                        {currency(row.amount)}
                      </td>
                    </tr>
                  ))}
                  {previewSuggestions.length === 0 && previewSubs.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-3 py-4 text-center text-text-muted italic">
                        No rows to preview.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              {csvResult && csvResult.rowCounts.total > previewSuggestions.length + previewSubs.length && (
                <div className="px-3 py-1.5 text-[11px] text-text-label bg-gray-50 border-t border-gray-100">
                  + {csvResult.rowCounts.total - previewSuggestions.length - previewSubs.length} more rows in the file
                </div>
              )}
            </div>
          </div>

          {/* Filename + columns hint */}
          {csvResult && (
            <div className="text-[11px] text-text-label italic break-all">
              File will be saved as <span className="font-mono text-text-secondary">{csvResult.filename}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-caption text-text-secondary hover:text-text-primary transition-colors"
          >
            {downloaded ? "Close" : "Cancel"}
          </button>
          <div className="flex items-center gap-3">
            {downloaded && (
              <span className="inline-flex items-center gap-1 text-[11px] text-accent-success font-medium">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
                Downloaded just now
              </span>
            )}
            <button
              type="button"
              onClick={handleDownload}
              disabled={!csvResult || csvResult.rowCounts.total === 0}
              className="inline-flex items-center gap-2 px-5 py-2 bg-primary text-white text-caption font-medium rounded-md hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download CSV
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SummaryTile({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "primary" | "success" | "emphasis";
}) {
  const valueClass =
    tone === "primary"
      ? "text-primary"
      : tone === "success"
        ? "text-accent-success"
        : tone === "emphasis"
          ? "text-text-primary font-bold"
          : "text-text-primary";
  return (
    <div className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-2.5">
      <div className="text-[10px] uppercase tracking-wider text-text-label">{label}</div>
      <div className={`text-body font-semibold tabular-nums mt-0.5 ${valueClass}`}>{value}</div>
    </div>
  );
}
