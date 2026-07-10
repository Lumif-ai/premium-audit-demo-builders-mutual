import { useState, useEffect, useRef } from "react";
import { AISuggestion, AuditorNote, Reviewer, SuggestionSource } from "../types";
import ConfidenceChip from "./ConfidenceChip";
import EditableText from "./EditableText";
import SourceChip from "./SourceChip";
import AuditorNoteItem from "./AuditorNoteItem";
import AiAttributionStamp from "./AiAttributionStamp";
import AssigneeSelector from "./AssigneeSelector";
import StatusSelector, { SuggestionStatus } from "./StatusSelector";

export interface PanelDecision {
  enteredImpact: number;
  reviewedAt: string;
  reviewedBy: string;
  editedTitle?: string;
  editedDescription?: string;
  addedNotes?: AuditorNote[];
}

interface AISuggestionPanelProps {
  suggestion: AISuggestion;
  isAccepted: boolean;
  isDismissed: boolean;
  decision?: PanelDecision;
  assignee?: Reviewer | null;
  status: SuggestionStatus;
  onAssign?: (next: Reviewer | null) => void;
  onSetManualStatus?: (next: SuggestionStatus) => void;
  onClose: () => void;
  onAccept: (decision: PanelDecision) => void;
  onDismiss: () => void;
  onNavigateSource?: (source: SuggestionSource) => void;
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

function statusDotClass(isAccepted: boolean, isDismissed: boolean): string {
  if (isAccepted) return "bg-accent-success";
  if (isDismissed) return "bg-gray-400";
  return "bg-gray-300";
}

export default function AISuggestionPanel({
  suggestion,
  isAccepted,
  isDismissed,
  decision,
  assignee,
  status,
  onAssign,
  onSetManualStatus,
  onClose,
  onAccept,
  onDismiss,
  onNavigateSource,
}: AISuggestionPanelProps) {
  const [title, setTitle] = useState(decision?.editedTitle ?? suggestion.title);
  const initialImpact = (): string => {
    if (decision) return decision.enteredImpact.toLocaleString("en-US");
    if (suggestion.suggestedImpact !== undefined) return suggestion.suggestedImpact.toLocaleString("en-US");
    return "";
  };
  const [impactInput, setImpactInput] = useState<string>(initialImpact);
  const [draftNote, setDraftNote] = useState("");
  const [localNotes, setLocalNotes] = useState<AuditorNote[]>([]);
  const noteInputRef = useRef<HTMLTextAreaElement>(null);

  // Reset local state when suggestion changes
  useEffect(() => {
    setTitle(decision?.editedTitle ?? suggestion.title);
    setImpactInput(initialImpact());
    setDraftNote("");
    setLocalNotes([]);
  }, [suggestion.id, decision?.enteredImpact]); // eslint-disable-line react-hooks/exhaustive-deps

  // Esc to close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const numeric = impactInput.replace(/[^0-9]/g, "");
  const parsedImpact = numeric ? parseInt(numeric, 10) : 0;
  const canAccept = parsedImpact > 0 || isAccepted;
  const isModifiedFromAi =
    suggestion.suggestedImpact !== undefined &&
    parsedImpact > 0 &&
    parsedImpact !== suggestion.suggestedImpact;

  const allNotes = [...localNotes, ...(suggestion.notes ?? [])];

  const handleAddNote = () => {
    if (draftNote.trim().length === 0) return;
    const note: AuditorNote = {
      id: `note-local-${Date.now()}`,
      author: "Jane Doe",
      authoredAt: new Date().toISOString(),
      body: draftNote.trim(),
    };
    setLocalNotes(prev => [note, ...prev]);
    setDraftNote("");
  };

  const handleAccept = () => {
    if (!canAccept) return;
    onAccept({
      enteredImpact: parsedImpact,
      reviewedAt: new Date().toISOString(),
      reviewedBy: "Jane Doe",
      editedTitle: title !== suggestion.title ? title : undefined,
      addedNotes: localNotes,
    });
  };

  const handleStatusChange = (next: SuggestionStatus) => {
    if (next === "accepted") {
      handleAccept();
      return;
    }
    if (next === "dismissed") {
      onDismiss();
      return;
    }
    // pending or in-progress
    onSetManualStatus?.(next);
  };

  const manualCitation =
    suggestion.manualRefs && suggestion.manualRefs.length > 0
      ? `${suggestion.manualRefs[0].manualType} ${suggestion.manualRefs[0].jurisdiction} ${suggestion.manualRefs[0].section}`
      : undefined;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-text-primary/15 z-40 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <aside
        className="fixed top-0 right-0 h-screen w-[520px] max-w-[92vw] bg-white border-l border-gray-200 shadow-xl z-50 flex flex-col"
        role="dialog"
        aria-label={`Reviewing suggestion: ${suggestion.title}`}
      >
        {/* Header */}
        <div className="px-5 pt-4 pb-3 border-b border-gray-200 flex items-start gap-3">
          <span className={`w-2 h-2 rounded-full mt-2.5 flex-shrink-0 ${statusDotClass(isAccepted, isDismissed)}`} aria-hidden="true" />
          <div className="flex-1 min-w-0">
            <EditableText
              value={title}
              onChange={setTitle}
              className="text-body font-semibold text-text-primary leading-snug"
              ariaLabel="Suggestion title"
            />
            <div className="text-[11px] text-text-label mt-1 flex items-center gap-1">
              <svg className="w-2.5 h-2.5 opacity-70" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              Click title to edit
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close panel"
            className="w-7 h-7 rounded-md text-text-muted hover:bg-gray-50 hover:text-text-primary flex items-center justify-center flex-shrink-0"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Meta row */}
        <div className="px-5 py-3 border-b border-gray-100 flex items-center gap-2 flex-wrap">
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-caption font-medium ${categoryClass(suggestion.category)}`}>
            {categoryLabel(suggestion.category)}
          </span>
          {suggestion.confidence !== undefined && (
            <ConfidenceChip confidence={suggestion.confidence} label={suggestion.confidenceLabel} />
          )}
          {manualCitation && (
            <span className="text-caption text-text-label">{manualCitation}</span>
          )}
          {(isAccepted || isDismissed) && decision && (
            <AiAttributionStamp reviewedBy={decision.reviewedBy} reviewedAt={decision.reviewedAt} variant={isAccepted ? "accepted" : "edited"} />
          )}
        </div>

        {/* Status + Assignment row */}
        {(onAssign || onSetManualStatus) && (
          <div className="px-5 py-2.5 border-b border-gray-100 flex items-center gap-x-5 gap-y-2 flex-wrap bg-gray-50/50">
            {onSetManualStatus && (
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-text-label">Status</span>
                <StatusSelector status={status} canAccept={canAccept} onChange={handleStatusChange} />
              </div>
            )}
            {onAssign && (
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-text-label">Reviewer</span>
                <AssigneeSelector assignee={assignee ?? null} onChange={onAssign} />
              </div>
            )}
            {assignee && assignee.id !== "u-jane" && !isAccepted && !isDismissed && (
              <span className="text-caption text-amber-700 inline-flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" aria-hidden="true" />
                Awaiting review
              </span>
            )}
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {/* AI recommendation — the recommended impact and the reasoning that derives it, together */}
          {suggestion.suggestedImpact !== undefined && (
            <section className="rounded-lg border border-primary/30 bg-primary/5 px-4 py-3">
              <div className="flex items-center gap-1.5 mb-1.5">
                <svg className="w-3.5 h-3.5 text-primary" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">AI recommendation</span>
              </div>
              <p className="text-xl font-semibold text-text-primary m-0 tabular-nums">
                +${suggestion.suggestedImpact.toLocaleString()} <span className="text-caption font-normal text-text-muted">additional premium</span>
              </p>
              {suggestion.reclassNote && (
                <p className="text-caption text-text-secondary leading-relaxed mt-1.5 m-0">{suggestion.reclassNote}</p>
              )}
            </section>
          )}

          {/* What the AI found (read-only - this is the AI's claim; auditor commentary goes in Notes) */}
          <section>
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-text-label m-0 mb-2">What the AI found</h4>
            <p className="text-body text-text-secondary leading-relaxed m-0 whitespace-pre-wrap">
              {suggestion.description}
            </p>
          </section>

          {/* Evidence */}
          {suggestion.evidence && (
            <section>
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-text-label mb-2 m-0">Evidence</h4>
              <blockquote className="bg-gray-50 border-l-2 border-l-primary px-4 py-2.5 m-0 rounded-r text-body text-text-primary leading-relaxed">
                "{suggestion.evidence.text}"
                <footer className="block text-[11px] text-text-label mt-1.5 not-italic">{suggestion.evidence.attribution}</footer>
              </blockquote>
            </section>
          )}

          {/* Sources */}
          {suggestion.sources && suggestion.sources.length > 0 && (
            <section>
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-text-label mb-2 m-0">
                Sources ({suggestion.sources.length})
              </h4>
              <div className="flex flex-col gap-1.5">
                {suggestion.sources.map(s => (
                  <SourceChip key={s.id} source={s} onNavigate={onNavigateSource} />
                ))}
              </div>
            </section>
          )}

          {/* Auditor notes */}
          <section>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-text-label m-0">
                Auditor notes ({allNotes.length})
              </h4>
            </div>
            {allNotes.length > 0 && (
              <div className="flex flex-col gap-2 mb-3">
                {allNotes.map(n => <AuditorNoteItem key={n.id} note={n} />)}
              </div>
            )}
            <textarea
              ref={noteInputRef}
              value={draftNote}
              onChange={(e) => setDraftNote(e.target.value)}
              placeholder="Add a note for the audit trail..."
              className="w-full min-h-[60px] px-3 py-2.5 border border-gray-200 rounded-md font-sans text-body text-text-primary bg-gray-50 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none resize-y placeholder:text-text-label"
            />
            <div className="flex justify-end gap-2 mt-1.5">
              <button
                type="button"
                onClick={() => setDraftNote("")}
                disabled={draftNote.length === 0}
                className="px-3 py-1 text-caption font-medium text-text-secondary bg-white border border-gray-200 rounded hover:bg-gray-50 disabled:text-text-disabled disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddNote}
                disabled={draftNote.trim().length === 0}
                className="px-3 py-1 text-caption font-medium text-white bg-primary rounded hover:bg-primary-hover disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Add note
              </button>
            </div>
          </section>
        </div>

        {/* Sticky footer */}
        {!isAccepted && !isDismissed && (
          <div className="px-5 py-3 border-t border-gray-200 bg-white">
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-text-label">Impact</span>
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-label text-body pointer-events-none">$</span>
                <input
                  value={impactInput ? Number(numeric).toLocaleString("en-US") : ""}
                  onChange={(e) => setImpactInput(e.target.value)}
                  placeholder="Enter premium impact"
                  aria-label="Enter premium impact in dollars"
                  className="w-full pl-7 pr-3 py-2 text-body font-semibold border border-gray-300 rounded-md tabular-nums text-right focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 placeholder:font-normal placeholder:text-text-label"
                />
              </div>
              <button
                type="button"
                onClick={onDismiss}
                className="px-4 py-2 text-caption font-medium text-text-primary bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Dismiss
              </button>
              <button
                type="button"
                onClick={handleAccept}
                disabled={!canAccept}
                className="px-4 py-2 text-caption font-semibold text-white bg-primary rounded-md hover:bg-primary-hover disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-1.5"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Accept
              </button>
            </div>
            {suggestion.suggestedImpact !== undefined && (
              <div className="mt-1.5 pl-[58px] text-[11px] text-text-label flex items-center gap-1.5">
                <svg className="w-3 h-3 opacity-70" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
                <span>
                  AI estimated <span className="font-medium text-text-secondary">${suggestion.suggestedImpact.toLocaleString()}</span>
                </span>
                {isModifiedFromAi && (
                  <span className="text-amber-600 font-medium">· Modified</span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Already decided footer */}
        {(isAccepted || isDismissed) && (
          <div className="px-5 py-4 border-t border-gray-200 bg-gray-50 text-caption text-text-muted flex items-center justify-between">
            <span>
              {isAccepted ? "Accepted" : "Dismissed"} · impact ${decision?.enteredImpact.toLocaleString() ?? 0}
            </span>
            <button
              type="button"
              onClick={onDismiss /* serves as "reopen" for now */}
              className="text-caption font-medium text-primary hover:underline"
            >
              Reopen
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
