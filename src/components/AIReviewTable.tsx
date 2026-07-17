import { AISuggestion, Reviewer } from "../types";
import { CURRENT_USER } from "../data/reviewers";
import ConfidenceChip from "./ConfidenceChip";

// Sign-aware currency: negatives (OCIP credits/reductions) render as "-$2,400",
// not "$-2,400".
const fmtMoney = (n: number) => `${n < 0 ? "-$" : "$"}${Math.abs(n).toLocaleString()}`;

interface AIReviewTableProps {
  suggestions: AISuggestion[];
  selectedId: string | null;
  acceptedIds: Set<string>;
  dismissedIds: Set<string>;
  enteredImpacts: Map<string, number>;
  reviewedAtMap: Map<string, string>;
  editedTitles?: Map<string, string>;
  assignedMap?: Map<string, Reviewer>;
  manualInProgressIds?: Set<string>;
  manualPendingIds?: Set<string>;
  onSelect: (id: string) => void;
}

function categoryLabel(c: AISuggestion["category"]): string {
  return c.split("_").map(w => w.charAt(0) + w.slice(1).toLowerCase()).join(" ");
}

function categoryClass(c: AISuggestion["category"]): string {
  switch (c) {
    case "MISCLASSIFICATION": return "bg-purple-50 text-purple-700";
    case "MISSING_EXPOSURE": return "bg-orange-50 text-orange-700";
    case "STATE_ALLOCATION": return "bg-green-50 text-green-700";
    case "ENDORSEMENT": return "bg-blue-50 text-blue-700";
    case "WRAP_UP_EXCLUSION": return "bg-teal-50 text-teal-700";
    case "PAYROLL_DISCREPANCY": return "bg-amber-50 text-amber-700";
    case "CLAIMS_MISMATCH": return "bg-red-50 text-red-700";
    default: return "bg-gray-100 text-gray-700";
  }
}

function statusDot(
  accepted: boolean,
  dismissed: boolean,
  awaitingReview: boolean,
  inProgress: boolean
): { cls: string; label: string } {
  if (accepted) return { cls: "bg-accent-success", label: "Accepted" };
  if (dismissed) return { cls: "bg-gray-400", label: "Dismissed" };
  if (awaitingReview) return { cls: "bg-amber-500", label: "Awaiting review" };
  if (inProgress) return { cls: "bg-blue-500", label: "In progress" };
  return { cls: "bg-gray-300", label: "Pending review" };
}

function statusPill(
  accepted: boolean,
  dismissed: boolean,
  awaitingReviewFor: Reviewer | undefined,
  inProgress: boolean
): { cls: string; label: string } {
  if (accepted) return { cls: "bg-green-50 text-green-700", label: "Accepted" };
  if (dismissed) return { cls: "bg-gray-100 text-gray-600", label: "Dismissed" };
  if (awaitingReviewFor) {
    return { cls: "bg-amber-50 text-amber-700", label: `Awaiting · ${awaitingReviewFor.name.split(" ")[0]}` };
  }
  if (inProgress) return { cls: "bg-blue-50 text-blue-700", label: "In progress" };
  return { cls: "bg-gray-50 text-gray-500", label: "Pending review" };
}

function formatTimeShort(iso: string | undefined): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  } catch { return ""; }
}

export default function AIReviewTable({
  suggestions,
  selectedId,
  acceptedIds,
  dismissedIds,
  enteredImpacts,
  reviewedAtMap,
  editedTitles,
  assignedMap,
  manualInProgressIds,
  manualPendingIds,
  onSelect,
}: AIReviewTableProps) {
  const pendingCount = suggestions.filter(s => !acceptedIds.has(s.id) && !dismissedIds.has(s.id)).length;
  const acceptedCount = suggestions.filter(s => acceptedIds.has(s.id)).length;
  const dismissedCount = suggestions.filter(s => dismissedIds.has(s.id)).length;

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="px-4 py-3 border-b border-gray-200 flex items-center gap-2 flex-wrap">
        <button className="inline-flex items-center gap-1.5 px-2.5 py-1 text-caption font-medium text-text-secondary bg-white border border-gray-200 rounded hover:bg-gray-50">
          <svg className="w-3 h-3 opacity-60" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
          Add filter
        </button>
        <span className="text-caption text-text-label">No active filters</span>
        <div className="ml-auto flex items-center gap-2">
          <button className="inline-flex items-center gap-1.5 px-2.5 py-1 text-caption font-medium text-text-secondary bg-white border border-gray-200 rounded hover:bg-gray-50">
            <svg className="w-3 h-3 opacity-60" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path d="M3 6h18M7 12h10M11 18h2" /></svg>
            Sort
          </button>
          <button className="inline-flex items-center gap-1.5 px-2.5 py-1 text-caption font-medium text-text-secondary bg-white border border-gray-200 rounded hover:bg-gray-50">
            <svg className="w-3 h-3 opacity-60" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
            Search
          </button>
        </div>
      </div>

      {/* Table */}
      <table className="w-full text-caption">
        <thead className="bg-white">
          <tr>
            <th className="w-8 px-3 py-2.5 border-b border-gray-200"></th>
            <th className="text-left px-3 py-2.5 text-[11px] font-medium text-text-label uppercase tracking-wider border-b border-gray-200">
              <span className="inline-flex items-center gap-1 cursor-pointer hover:text-text-secondary">
                Suggestion
                <span className="inline-flex flex-col leading-[6px] text-primary text-[8px] ml-0.5">
                  <span>▲</span><span className="text-gray-300">▽</span>
                </span>
              </span>
            </th>
            <th className="text-left w-[140px] px-3 py-2.5 text-[11px] font-medium text-text-label uppercase tracking-wider border-b border-gray-200">Category</th>
            <th className="text-left w-[120px] px-3 py-2.5 text-[11px] font-medium text-text-label uppercase tracking-wider border-b border-gray-200">Confidence</th>
            <th className="text-left w-[150px] px-3 py-2.5 text-[11px] font-medium text-text-label uppercase tracking-wider border-b border-gray-200">Premium impact</th>
            <th className="text-left w-[150px] px-3 py-2.5 text-[11px] font-medium text-text-label uppercase tracking-wider border-b border-gray-200">Reviewer</th>
            <th className="text-left w-[140px] px-3 py-2.5 text-[11px] font-medium text-text-label uppercase tracking-wider border-b border-gray-200">Status</th>
          </tr>
        </thead>
        <tbody>
          {suggestions.map((s) => {
            const isAccepted = acceptedIds.has(s.id);
            const isDismissed = dismissedIds.has(s.id);
            const isSelected = selectedId === s.id;
            const assigned = assignedMap?.get(s.id);
            const awaitingFor = !isAccepted && !isDismissed && assigned && assigned.id !== CURRENT_USER.id ? assigned : undefined;
            const hasNotes = (s.notes?.length ?? 0) > 0;
            const isManuallyPending = manualPendingIds?.has(s.id) ?? false;
            const isManuallyInProgress = manualInProgressIds?.has(s.id) ?? false;
            const isInProgress =
              !isAccepted &&
              !isDismissed &&
              !awaitingFor &&
              (isManuallyInProgress || (hasNotes && !isManuallyPending));
            const dot = statusDot(isAccepted, isDismissed, !!awaitingFor, isInProgress);
            const pill = statusPill(isAccepted, isDismissed, awaitingFor, isInProgress);
            const impactValue = enteredImpacts.get(s.id);
            const owner = assigned ?? CURRENT_USER;
            const isModifiedFromAi =
              isAccepted &&
              impactValue !== undefined &&
              s.suggestedImpact !== undefined &&
              impactValue !== s.suggestedImpact;
            return (
              <tr
                key={s.id}
                onClick={() => onSelect(s.id)}
                className={`cursor-pointer transition-colors border-b border-gray-100 last:border-b-0 ${
                  isSelected ? "bg-primary/[0.04]" : "hover:bg-gray-50"
                } ${isAccepted || isDismissed ? "text-text-muted" : ""}`}
                style={isSelected ? { boxShadow: "inset 2px 0 0 var(--color-primary, #E94F37)" } : undefined}
              >
                <td className="px-3 py-3 align-middle">
                  <span className={`w-1.5 h-1.5 rounded-full inline-block ${dot.cls}`} title={dot.label} aria-label={dot.label} />
                </td>
                <td className="px-3 py-3 align-middle">
                  <span className={`font-medium leading-snug ${isAccepted || isDismissed ? "text-text-secondary" : "text-text-primary"}`}>
                    {editedTitles?.get(s.id) ?? s.title}
                  </span>
                  {editedTitles?.has(s.id) && (
                    <span className="ml-2 text-[10px] text-text-label uppercase tracking-wider font-medium">edited</span>
                  )}
                </td>
                <td className="px-3 py-3 align-middle">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium ${categoryClass(s.category)}`}>
                    {categoryLabel(s.category)}
                  </span>
                </td>
                <td className="px-3 py-3 align-middle">
                  {s.confidence !== undefined ? (
                    <ConfidenceChip confidence={s.confidence} label={s.confidenceLabel} />
                  ) : (
                    <span className="text-text-label">—</span>
                  )}
                </td>
                <td className="px-3 py-3 align-middle tabular-nums">
                  {isAccepted && impactValue !== undefined ? (
                    <div className="flex flex-col">
                      <span className={`font-medium ${impactValue === 0 ? "text-text-muted font-normal" : "text-text-primary"}`}>
                        {fmtMoney(impactValue)}
                      </span>
                      {isModifiedFromAi && (
                        <span className="text-[10px] text-text-label">
                          Modified from {fmtMoney(s.suggestedImpact!)}
                        </span>
                      )}
                    </div>
                  ) : isDismissed ? (
                    <span className="text-text-label">—</span>
                  ) : s.suggestedImpact !== undefined ? (
                    <div className="flex flex-col">
                      <span className="font-medium text-text-secondary">{fmtMoney(s.suggestedImpact)}</span>
                      <span className="text-[10px] text-text-label">AI suggested</span>
                    </div>
                  ) : (
                    <span className="text-text-label">—</span>
                  )}
                </td>
                <td className="px-3 py-3 align-middle">
                  <div className="flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="w-5 h-5 rounded-full bg-gray-200 text-text-secondary font-semibold text-[9px] flex items-center justify-center flex-shrink-0"
                    >
                      {owner.initials}
                    </span>
                    <div className="flex flex-col leading-tight">
                      <span className="text-caption text-text-primary font-medium truncate">
                        {owner.id === CURRENT_USER.id ? "You" : owner.name}
                      </span>
                      {reviewedAtMap.has(s.id) ? (
                        <span className="text-[10px] text-text-label inline-flex items-center gap-0.5">
                          <svg className="w-2.5 h-2.5 text-accent-success" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24" aria-hidden="true">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                          {formatTimeShort(reviewedAtMap.get(s.id))}
                        </span>
                      ) : (
                        <span className="text-[10px] text-text-label">{owner.role}</span>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3 align-middle">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium whitespace-nowrap ${pill.cls}`}>
                    {pill.label}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Footer */}
      <div className="px-4 py-2.5 border-t border-gray-200 bg-white text-[11px] text-text-label flex items-center justify-between">
        <span>{suggestions.length} suggestions · {pendingCount} pending · {acceptedCount} accepted · {dismissedCount} dismissed</span>
        <span>Click a row to review</span>
      </div>
    </div>
  );
}
