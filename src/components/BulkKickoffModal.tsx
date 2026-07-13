import { useEffect, useMemo, useRef, useState } from "react";
import type { KickoffPipelineEntry } from "../services/mockDataService";
import {
  setAuditType,
  recommendTypeForPolicy,
  getPreAuditTypeOverride,
  setPreAuditTypeOverride,
} from "../services/mockDataService";
import type { AuditType } from "../types";
import AuditLetterEditor, {
  buildDefaultLetterBody,
  type EditableLetterBody,
  type LetterContext,
} from "./AuditLetterEditor";
import AuditTypeSelector from "./AuditTypeSelector";

interface BulkKickoffModalProps {
  isOpen: boolean;
  onClose: () => void;
  entries: KickoffPipelineEntry[];
  preselectedId?: string;                   // when opened from a per-row link
  onSendComplete: (result: {
    sentAt: string;
    channels: string[];
    selectedIds: string[];
  }) => void;
}

const PERSONALIZE_MS = 800;
const PER_RECIPIENT_MS = 450;
const LOGGING_MS = 700;

function daysUntil(iso: string): number {
  const diff = new Date(iso).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function deadlineDateString(): string {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

// Bulk mode applies one template to many — the context fields are not
// substituted (preview shows {{CHIPS}}), but we still build a typed context
// so AuditLetterEditor accepts it.
function makeTemplateContext(): LetterContext {
  return {
    insuredName: "",
    policyNumber: "",
    effectiveFrom: "",
    effectiveTo: "",
    auditType: "VIRTUAL",
    auditorName: "",
    deadlineDate: deadlineDateString(),
    classCode: "",
  };
}

export default function BulkKickoffModal({
  isOpen,
  onClose,
  entries,
  preselectedId,
  onSendComplete,
}: BulkKickoffModalProps) {
  const [emailChecked, setEmailChecked] = useState(true);
  const [letterChecked, setLetterChecked] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [letterBody, setLetterBody] = useState<EditableLetterBody>(() =>
    buildDefaultLetterBody("VIRTUAL"),
  );
  const [sendingPhase, setSendingPhase] = useState<
    "idle" | "personalizing" | "perRecipient" | "logging" | "done"
  >("idle");
  const [progressIdx, setProgressIdx] = useState(0);
  // Pass V — per-row audit-type overrides. Keyed by entry id; absent means
  // we fall back to the audit's recommended/current type. The override is
  // also persisted via setAuditType so AuditQueue / AuditOverview reflect it.
  const [typeOverrides, setTypeOverrides] = useState<Map<string, AuditType>>(new Map());

  // For AUDIT-READY rows the type comes from the audit record; for PRE-AUDIT
  // rows we fall back to the auditor's pre-audit pick, then the AI's
  // policy-level recommendation — never a blind VIRTUAL default. This mirrors
  // the AuditQueue row logic so every row shows a populated type dropdown.
  const effectiveTypeFor = (entry: KickoffPipelineEntry): AuditType =>
    typeOverrides.get(entry.id) ??
    entry.audit?.type ??
    getPreAuditTypeOverride(entry.policy.id) ??
    recommendTypeForPolicy(entry.policy).recommendedType;

  const recommendationFor = (entry: KickoffPipelineEntry) =>
    entry.audit?.auditTypeRecommendation ?? recommendTypeForPolicy(entry.policy);

  const updateTypeFor = (entry: KickoffPipelineEntry, next: AuditType) => {
    setTypeOverrides((prev) => {
      const map = new Map(prev);
      map.set(entry.id, next);
      return map;
    });
    if (entry.audit) setAuditType(entry.audit.id, next);
    else setPreAuditTypeOverride(entry.policy.id, next);
  };
  const onSendCompleteRef = useRef(onSendComplete);

  useEffect(() => {
    onSendCompleteRef.current = onSendComplete;
  }, [onSendComplete]);

  // Default: select all unsent entries (or just the preselected one when launched per-row).
  // Also reset letter body to defaults each open so prior edits don't leak.
  useEffect(() => {
    if (!isOpen) return;
    if (preselectedId) {
      setSelectedIds(new Set([preselectedId]));
      // In per-row mode the preview uses the targeted audit's actual type so
      // the letter reads as the right template.
      const entry = entries.find((e) => e.id === preselectedId);
      const seedType: AuditType = entry?.audit?.type ?? "VIRTUAL";
      setLetterBody(buildDefaultLetterBody(seedType));
    } else {
      setSelectedIds(new Set(entries.filter((e) => !e.notificationSent).map((e) => e.id)));
      setLetterBody(buildDefaultLetterBody("VIRTUAL"));
    }
    setTypeOverrides(new Map());
    setSendingPhase("idle");
    setProgressIdx(0);
  }, [isOpen, entries, preselectedId]);

  // Esc closes when not actively sending.
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && (sendingPhase === "idle" || sendingPhase === "done")) onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, sendingPhase, onClose]);

  const selectedEntries = useMemo(
    () => entries.filter((e) => selectedIds.has(e.id)),
    [entries, selectedIds],
  );

  // Per-row launches feed a real policy/audit into the preview so it reads as
  // an authentic letter for that insured. Bulk launches show {{MERGE_FIELDS}}.
  const previewMode: "template" | "personalized" = preselectedId ? "personalized" : "template";
  const previewContext = useMemo<LetterContext>(() => {
    if (preselectedId) {
      const entry = entries.find((e) => e.id === preselectedId);
      if (entry) {
        const policy = entry.policy;
        return {
          insuredName: policy.name,
          streetAddress: policy.primaryState === "NC" ? "1240 Capital Blvd, Suite 4" : undefined,
          cityStateZip: policy.primaryState === "NC" ? "Raleigh, NC 27603" : undefined,
          policyNumber: policy.policyNumber,
          effectiveFrom: policy.effectiveFrom,
          effectiveTo: policy.effectiveTo,
          auditType: effectiveTypeFor(entry),
          auditorName: entry.audit?.assignedAuditor ?? "Premium Audit Department",
          deadlineDate: deadlineDateString(),
          classCode: policy.classCodes[0] ?? "",
        };
      }
    }
    return makeTemplateContext();
    // effectiveTypeFor reads typeOverrides; include it so preview updates live.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preselectedId, entries, typeOverrides]);

  // Pass V — when the per-row preview's audit type changes, rebuild the
  // default letter body so the records list / phrasing matches the new
  // template. Only fires in per-row (preselected) mode.
  useEffect(() => {
    if (!preselectedId) return;
    setLetterBody(buildDefaultLetterBody(previewContext.auditType));
  }, [preselectedId, previewContext.auditType]);

  // Phase machine: personalizing → perRecipient (tick per recipient) → logging → done
  useEffect(() => {
    if (sendingPhase === "personalizing") {
      const t = setTimeout(() => {
        setProgressIdx(0);
        setSendingPhase("perRecipient");
      }, PERSONALIZE_MS);
      return () => clearTimeout(t);
    }
    if (sendingPhase === "perRecipient") {
      const total = selectedEntries.length;
      if (total === 0) {
        setSendingPhase("logging");
        return;
      }
      const tick = setInterval(() => {
        setProgressIdx((prev) => {
          if (prev + 1 >= total) {
            clearInterval(tick);
            setSendingPhase("logging");
            return total;
          }
          return prev + 1;
        });
      }, PER_RECIPIENT_MS);
      return () => clearInterval(tick);
    }
    if (sendingPhase === "logging") {
      const t = setTimeout(() => {
        const channels: string[] = [];
        if (emailChecked) channels.push("Email");
        if (letterChecked) channels.push("Certified letter PDF");
        const sentAt = new Date().toISOString();
        onSendCompleteRef.current({
          sentAt,
          channels,
          selectedIds: selectedEntries.map((e) => e.id),
        });
        setSendingPhase("done");
      }, LOGGING_MS);
      return () => clearTimeout(t);
    }
  }, [sendingPhase, selectedEntries, emailChecked, letterChecked]);

  if (!isOpen) return null;

  const isSending = sendingPhase !== "idle" && sendingPhase !== "done";
  const canSend =
    !isSending &&
    sendingPhase !== "done" &&
    (emailChecked || letterChecked) &&
    selectedEntries.length > 0;

  const totalSelectable = entries.filter((e) => !e.notificationSent).length;
  const allSelected =
    selectedIds.size > 0 && selectedIds.size === totalSelectable;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(entries.filter((e) => !e.notificationSent).map((e) => e.id)));
    }
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSend = () => {
    if (!canSend) return;
    setProgressIdx(0);
    setSendingPhase("personalizing");
  };

  const handleBackdrop = (e: React.MouseEvent) => {
    if (isSending) return;
    if (e.target === e.currentTarget) onClose();
  };

  const currentRecipient =
    sendingPhase === "perRecipient" && selectedEntries[progressIdx]
      ? selectedEntries[progressIdx]
      : null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 animate-[fadeIn_200ms_ease-out]"
      onClick={handleBackdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="bulk-kickoff-title"
    >
      <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-gray-100">
          <div className="min-w-0">
            <h2 id="bulk-kickoff-title" className="text-h3 font-semibold text-text-primary">
              {preselectedId ? "Audit notification letter" : "Send audit notification letters"}
            </h2>
            <p className="text-caption text-text-secondary mt-0.5">
              {preselectedId
                ? `${previewContext.insuredName} · Policy ${previewContext.policyNumber}`
                : `${entries.length} insureds awaiting notification. Edit the template once; each letter is personalized on send.`}
            </p>
          </div>
          {!isSending && (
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
          )}
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 px-6 py-5 space-y-5">
          {sendingPhase === "done" ? (
            <div className="text-center py-10 space-y-3">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent-success/10 text-accent-success">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="text-h3 font-semibold text-text-primary">
                {selectedEntries.length} audit notification {selectedEntries.length === 1 ? "letter" : "letters"} sent
              </div>
              <div className="text-caption text-text-secondary max-w-md mx-auto">
                {selectedEntries.length === 1 ? "It stays" : "They stay"} in Upcoming Audits as "Notification sent" with the timeline step stamped. {selectedEntries.length === 1 ? "It moves" : "They move"} to Ongoing Audits once records arrive from the insured.
              </div>
              {/* Pass AF (#4) — automated virtual-call setup beat. Kept light: a
                  secondary confirmation, not a hero moment. */}
              <div className="mt-4 inline-flex items-start gap-2 text-caption text-text-secondary bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 max-w-md mx-auto text-left">
                <svg className="w-4 h-4 flex-shrink-0 mt-0.5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <span>For virtual audits, the Teams call was scheduled automatically and the invite sent to the insured, no back-and-forth needed.</span>
              </div>
            </div>
          ) : (
            <>
              {/* Editable letter (single-column WYSIWYG). Per-row launches use
                  the actual policy context for substitution; bulk launches show
                  {{MERGE_FIELDS}}. Channel toggles below control which sections
                  (email cover / PDF attachment) render in the preview. */}
              <AuditLetterEditor
                body={letterBody}
                onBodyChange={setLetterBody}
                context={previewContext}
                mode={previewMode}
                emailChecked={emailChecked}
                letterChecked={letterChecked}
                disabled={isSending}
              />

              {/* Channels */}
              <div>
                <div className="text-caption text-text-label uppercase tracking-wider mb-2">Send via</div>
                <div className="flex items-center gap-4 flex-wrap">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={emailChecked}
                      onChange={(e) => setEmailChecked(e.target.checked)}
                      disabled={isSending}
                      className="w-4 h-4 accent-primary"
                    />
                    <span className="text-caption text-text-primary">Email</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={letterChecked}
                      onChange={(e) => setLetterChecked(e.target.checked)}
                      disabled={isSending}
                      className="w-4 h-4 accent-primary"
                    />
                    <span className="text-caption text-text-primary">Letter (PDF attached)</span>
                  </label>
                </div>
              </div>

              {/* Recipients table */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="text-caption text-text-label uppercase tracking-wider">
                    Recipients ({selectedIds.size} of {entries.length} selected)
                  </div>
                  {!preselectedId && !isSending && (
                    <button
                      type="button"
                      onClick={toggleSelectAll}
                      className="text-[11px] text-primary hover:underline font-medium"
                    >
                      {allSelected ? "Clear all" : "Select all"}
                    </button>
                  )}
                </div>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="max-h-64 overflow-y-auto divide-y divide-gray-100">
                    {entries.map((entry, idx) => {
                      const isSelected = selectedIds.has(entry.id);
                      const days = daysUntil(entry.dueDate);
                      const isUrgent = days <= 14;
                      const alreadySent = !!entry.notificationSent;
                      const isCurrent =
                        sendingPhase === "perRecipient" && currentRecipient?.id === entry.id;
                      // Recipients table only renders before "done"; show a green tick once the
                      // tick-loop has moved past this row (or once we've reached the logging stage).
                      const wasSentThisBatch =
                        isSelected &&
                        (sendingPhase === "logging" ||
                          (sendingPhase === "perRecipient" &&
                            selectedEntries.findIndex((e) => e.id === entry.id) < progressIdx));
                      return (
                        <label
                          key={entry.id}
                          className={`flex items-center gap-3 px-4 py-2.5 transition-colors ${
                            alreadySent
                              ? "bg-gray-50 opacity-60 cursor-not-allowed"
                              : isCurrent
                                ? "bg-primary/10"
                                : isSelected
                                  ? "bg-primary/5 hover:bg-primary/10 cursor-pointer"
                                  : "hover:bg-gray-50 cursor-pointer"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleOne(entry.id)}
                            disabled={alreadySent || isSending || !!preselectedId}
                            className="w-4 h-4 accent-primary flex-shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-caption font-medium text-text-primary truncate">
                                {entry.policy.name}
                              </span>
                              {entry.audit ? (
                                <span className="text-[10px] uppercase tracking-wider text-text-label bg-gray-100 rounded px-1.5 py-0.5">
                                  Audit ready
                                </span>
                              ) : (
                                <span className="text-[10px] uppercase tracking-wider text-text-label bg-gray-100 rounded px-1.5 py-0.5">
                                  Pre-audit
                                </span>
                              )}
                              {alreadySent && (
                                <span className="text-[10px] uppercase tracking-wider text-accent-success bg-accent-success/10 rounded px-1.5 py-0.5">
                                  Sent
                                </span>
                              )}
                              {wasSentThisBatch && !alreadySent && (
                                <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-accent-success">
                                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                  </svg>
                                  Sent
                                </span>
                              )}
                              {isCurrent && (
                                <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-primary">
                                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                                  Sending…
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-text-secondary truncate">
                              {entry.policy.policyNumber} · {entry.contactEmail} ·{" "}
                              <span className={isUrgent ? "text-accent-warning font-medium" : ""}>
                                {days > 0 ? `due in ${days} days` : `${Math.abs(days)} days overdue`}
                              </span>
                            </div>
                          </div>
                          {/* Pass V — per-row audit type override. Drives the
                              letter template that this insured's letter uses.
                              Click + mousedown both stopped so the surrounding
                              label doesn't bubble to the row checkbox. */}
                          <div
                            className="flex-shrink-0"
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                            }}
                            onMouseDown={(e) => e.stopPropagation()}
                          >
                            <AuditTypeSelector
                              size="sm"
                              value={effectiveTypeFor(entry)}
                              recommendation={recommendationFor(entry)}
                              onChange={(next) => updateTypeFor(entry, next)}
                              hideProvenance={alreadySent}
                            />
                          </div>
                          <div className="text-[11px] text-text-label flex-shrink-0">
                            #{idx + 1}
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
                {entries.length === 0 && (
                  <div className="text-caption text-text-muted italic px-4 py-6 text-center">
                    No audits are currently waiting for notification.
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between gap-3">
          {sendingPhase === "personalizing" && (
            <div className="flex items-center gap-3 w-full">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse flex-shrink-0" aria-hidden="true" />
              <span className="text-caption text-text-primary font-medium">
                Personalizing {selectedEntries.length} letter{selectedEntries.length === 1 ? "" : "s"}…
              </span>
            </div>
          )}
          {sendingPhase === "perRecipient" && (
            <div className="flex items-center gap-3 w-full">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse flex-shrink-0" aria-hidden="true" />
              <div className="flex-1 min-w-0">
                <div className="text-caption text-text-primary font-medium truncate">
                  Sending to {currentRecipient?.policy.name ?? "…"}
                </div>
                <div className="h-1 bg-gray-100 rounded mt-1 overflow-hidden">
                  <div
                    className="h-1 bg-primary transition-all"
                    style={{
                      width: `${Math.round(((progressIdx + 1) / Math.max(selectedEntries.length, 1)) * 100)}%`,
                    }}
                  />
                </div>
              </div>
              <span className="text-[11px] text-text-secondary tabular-nums flex-shrink-0">
                {Math.min(progressIdx + 1, selectedEntries.length)} / {selectedEntries.length}
              </span>
            </div>
          )}
          {sendingPhase === "logging" && (
            <div className="flex items-center gap-3 w-full">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse flex-shrink-0" aria-hidden="true" />
              <span className="text-caption text-text-primary font-medium">
                Logging to audit timelines…
              </span>
            </div>
          )}
          {sendingPhase === "done" && (
            <button
              type="button"
              onClick={onClose}
              className="ml-auto px-5 py-2 bg-primary text-white text-caption font-medium rounded-md hover:bg-primary/90 transition-colors"
            >
              Back to queue
            </button>
          )}
          {sendingPhase === "idle" && (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-caption text-text-secondary hover:text-text-primary transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSend}
                disabled={!canSend}
                className="inline-flex items-center gap-2 px-5 py-2 bg-primary text-white text-caption font-medium rounded-md hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Send notification to {selectedEntries.length} insured{selectedEntries.length === 1 ? "" : "s"}
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
