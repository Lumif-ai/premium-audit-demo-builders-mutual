import { useEffect } from "react";
import type { DisbursementRow } from "../types";
import ConfidenceChip from "./ConfidenceChip";

interface DisbursementSourcePanelProps {
  row: DisbursementRow | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (rowId: string) => void;
  onMarkNotSub: (rowId: string) => void;
}

const currency = (n: number): string =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const formatDate = (iso: string): string => {
  try {
    return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return iso;
  }
};

// Pass C drill-down panel. 480px slide-in from right.
// SIBLING to AISuggestionPanel (NOT a variant — different content structure per Frost).
// Shows source payments table + 4-bullet AI reasoning + Confirm/Mark-not actions.
export default function DisbursementSourcePanel({
  row,
  isOpen,
  onClose,
  onConfirm,
  onMarkNotSub,
}: DisbursementSourcePanelProps) {
  // Esc to close
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !row) return null;

  // Use the structured bullets if present (per Tufte / brainstorm decision),
  // otherwise fall back to the prose aiReasoning.
  const bullets = row.aiReasoningBullets ?? null;

  return (
    <>
      {/* Click-outside backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/10"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="fixed top-0 right-0 h-full w-[480px] bg-white z-50 shadow-2xl border-l border-gray-100 flex flex-col animate-[slideInRight_220ms_ease-out]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dsp-vendor-title"
      >
        {/* Header */}
        <header className="px-6 pt-5 pb-4 border-b border-gray-100">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-caption text-text-label uppercase tracking-wider mb-1">
                Possible subcontractor · review
              </div>
              <h3 id="dsp-vendor-title" className="text-h3 font-semibold text-text-primary m-0 truncate">
                {row.vendor}
              </h3>
              <div className="mt-2 flex items-center gap-3">
                <span className="text-body font-medium text-text-primary tabular-nums">
                  {currency(row.totalPaid)}
                </span>
                <span className="text-text-label" aria-hidden="true">·</span>
                <ConfidenceChip confidence={row.confidence} label={row.confidenceLabel} />
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-text-label hover:text-text-primary p-1 -mt-1 -mr-1 flex-shrink-0"
              aria-label="Close"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Source payments table */}
          {row.sourcePayments && row.sourcePayments.length > 0 && (
            <section>
              <h4 className="text-caption font-semibold text-text-secondary uppercase tracking-wider m-0 mb-2.5">
                Source payments ({row.sourcePayments.length})
              </h4>
              <div className="border border-gray-100 rounded-lg overflow-hidden">
                <table className="w-full text-caption">
                  <thead className="bg-gray-50 text-[11px] uppercase tracking-wider text-text-label">
                    <tr>
                      <th className="text-left px-3 py-2 font-medium">Date</th>
                      <th className="text-left px-3 py-2 font-medium">Reference</th>
                      <th className="text-right px-3 py-2 font-medium">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {row.sourcePayments.map((p, idx) => (
                      <tr
                        key={`${p.date}-${idx}`}
                        className="border-t border-gray-100 first:border-t-0"
                      >
                        <td className="px-3 py-2 text-text-primary tabular-nums">{formatDate(p.date)}</td>
                        <td className="px-3 py-2 text-text-secondary font-mono text-[11px]">{p.reference ?? "—"}</td>
                        <td className="px-3 py-2 text-right text-text-primary tabular-nums font-medium">
                          {currency(p.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* AI reasoning — bullets preferred, prose fallback */}
          <section>
            <h4 className="text-caption font-semibold text-text-secondary uppercase tracking-wider m-0 mb-2.5">
              Why the AI flagged this
            </h4>
            {bullets ? (
              <ul className="space-y-2 list-none p-0 m-0 border-l-2 border-l-amber-300 pl-4 bg-amber-50/40 py-3 pr-3 rounded-r">
                {bullets.map((bullet, idx) => (
                  <li key={idx} className="text-body text-text-primary leading-snug flex gap-2">
                    <span className="text-amber-600 font-bold flex-shrink-0 mt-0.5" aria-hidden="true">
                      ·
                    </span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-body text-text-primary leading-relaxed m-0 border-l-2 border-l-amber-300 pl-4 bg-amber-50/40 py-3 pr-3 rounded-r">
                {row.aiReasoning}
              </p>
            )}
            {row.suggestedClassCode && (
              <div className="mt-3 text-caption text-text-secondary">
                <span className="text-text-label">Suggested class code: </span>
                <span className="text-text-primary font-medium">{row.suggestedClassCode}</span>
              </div>
            )}
          </section>

          {/* COI status */}
          {row.coiOnFile === false && (
            <section>
              <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded text-caption">
                <svg className="w-4 h-4 text-text-label flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-text-secondary">
                  No Certificate of Insurance on file. Request from insured before confirming.
                </span>
              </div>
            </section>
          )}
        </div>

        {/* Footer actions */}
        <footer className="px-6 py-4 border-t border-gray-100 bg-white flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onMarkNotSub(row.id)}
            className="text-caption text-text-secondary hover:text-text-primary font-medium underline underline-offset-4 decoration-text-label/40 hover:decoration-text-primary"
          >
            Mark as Not a Sub
          </button>
          <button
            type="button"
            onClick={() => onConfirm(row.id)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-body font-medium hover:bg-primary/90 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
            Confirm as Sub
          </button>
        </footer>
      </aside>
    </>
  );
}
