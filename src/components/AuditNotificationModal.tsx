import { useEffect, useMemo, useRef, useState } from "react";
import type { Audit, AuditType, Policy } from "../types";
import { setAuditType } from "../services/mockDataService";
import AuditLetterEditor, {
  buildDefaultLetterBody,
  type EditableLetterBody,
  type LetterContext,
} from "./AuditLetterEditor";
import AuditTypeSelector from "./AuditTypeSelector";

interface AuditNotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendComplete: (result: { channels: string[]; sentAt: string }) => void;
  audit: Audit;
  policy: Policy;
}

const SEND_STAGES = [
  "Sending via email…",
  "Attaching letter PDF…",
  "Logging to audit timeline…",
];

function deadlineDateString(): string {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export default function AuditNotificationModal({
  isOpen,
  onClose,
  onSendComplete,
  audit,
  policy,
}: AuditNotificationModalProps) {
  const [emailChecked, setEmailChecked] = useState(true);
  const [letterChecked, setLetterChecked] = useState(true);
  // Pass V — local mirror of audit.type so the auditor can change the type
  // here and watch the letter template update before sending. Persisted via
  // setAuditType so AuditOverview / AuditQueue reflect the change too.
  const [currentType, setCurrentType] = useState<AuditType>(audit.type);
  const [letterBody, setLetterBody] = useState<EditableLetterBody>(() =>
    buildDefaultLetterBody(audit.type),
  );
  const [sending, setSending] = useState(false);
  const [sendStageIdx, setSendStageIdx] = useState(0);

  const onSendCompleteRef = useRef(onSendComplete);
  useEffect(() => {
    onSendCompleteRef.current = onSendComplete;
  }, [onSendComplete]);

  // Reset body defaults each time the modal opens so prior session edits don't leak.
  useEffect(() => {
    if (!isOpen) return;
    setCurrentType(audit.type);
    setLetterBody(buildDefaultLetterBody(audit.type));
    setSending(false);
    setSendStageIdx(0);
  }, [isOpen, audit.type]);

  // Rebuild the letter when the type changes mid-session so the records list
  // and phrasing match the new template.
  useEffect(() => {
    if (!isOpen) return;
    setLetterBody(buildDefaultLetterBody(currentType));
  }, [currentType, isOpen]);

  const handleTypeChange = (next: AuditType) => {
    setCurrentType(next);
    setAuditType(audit.id, next);
  };

  // Esc to close (only when not sending)
  useEffect(() => {
    if (!isOpen || sending) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, sending, onClose]);

  // Drive the 3-stage sending animation, then fire onSendComplete + close.
  useEffect(() => {
    if (!sending) return;
    const stageMs = 1000;
    const stageTimer = setInterval(() => {
      setSendStageIdx((prev) => Math.min(prev + 1, SEND_STAGES.length - 1));
    }, stageMs);
    const finishTimer = setTimeout(() => {
      const channels: string[] = [];
      if (emailChecked) channels.push("Email");
      if (letterChecked) channels.push("Certified letter PDF");
      onSendCompleteRef.current({ channels, sentAt: new Date().toISOString() });
    }, SEND_STAGES.length * stageMs);
    return () => {
      clearInterval(stageTimer);
      clearTimeout(finishTimer);
    };
  }, [sending, emailChecked, letterChecked]);

  // Build letter context from real audit + policy (personalized substitution).
  const context = useMemo<LetterContext>(() => {
    const streetAddress = policy.primaryState === "NC" ? "1240 Capital Blvd, Suite 4" : undefined;
    const cityStateZip = policy.primaryState === "NC" ? "Raleigh, NC 27603" : undefined;
    return {
      insuredName: policy.name,
      streetAddress,
      cityStateZip,
      policyNumber: policy.policyNumber,
      effectiveFrom: policy.effectiveFrom,
      effectiveTo: policy.effectiveTo,
      auditType: currentType,
      auditorName: audit.assignedAuditor,
      deadlineDate: deadlineDateString(),
      classCode: policy.classCodes[0] ?? "",
    };
  }, [policy, audit, currentType]);

  if (!isOpen) return null;

  const canSend = (emailChecked || letterChecked) && !sending;

  const handleSend = () => {
    if (!canSend) return;
    setSendStageIdx(0);
    setSending(true);
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (sending) return;
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 animate-[fadeIn_200ms_ease-out]"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="audit-notification-title"
    >
      <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-gray-100">
          <div className="min-w-0">
            <h2 id="audit-notification-title" className="text-h3 font-semibold text-text-primary">
              Audit notification letter
            </h2>
            <p className="text-caption text-text-secondary mt-0.5 truncate">
              {policy.name} · Policy {policy.policyNumber}
            </p>
            <div className="mt-2">
              <AuditTypeSelector
                size="sm"
                value={currentType}
                recommendation={audit.auditTypeRecommendation}
                onChange={handleTypeChange}
                hideProvenance={sending}
              />
            </div>
          </div>
          {!sending && (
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
          {/* Editable letter (single-column WYSIWYG). Channel toggles control
              which sections (email cover / PDF attachment) render. */}
          <AuditLetterEditor
            body={letterBody}
            onBodyChange={setLetterBody}
            context={context}
            mode="personalized"
            emailChecked={emailChecked}
            letterChecked={letterChecked}
            disabled={sending}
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
                  disabled={sending}
                  className="w-4 h-4 accent-primary"
                />
                <span className="text-caption text-text-primary">Email</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={letterChecked}
                  onChange={(e) => setLetterChecked(e.target.checked)}
                  disabled={sending}
                  className="w-4 h-4 accent-primary"
                />
                <span className="text-caption text-text-primary">Letter (PDF attached)</span>
              </label>
              <span className="text-[11px] text-text-label italic">Default: both</span>
            </div>
          </div>

          {/* AI footnote */}
          <div className="text-[11px] text-text-label italic">
            Records list and salutation auto-generated from policy class {policy.classCodes[0]} and{" "}
            {currentType === "FIELD"
              ? "field"
              : currentType === "SELF_SERVICE"
                ? "self-service"
                : "virtual"}{" "}
            audit type. Edit any section above to customize.
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between gap-3">
          {sending ? (
            <div className="flex items-center gap-3 w-full">
              <span
                className="w-2 h-2 rounded-full bg-primary animate-pulse flex-shrink-0"
                aria-hidden="true"
              />
              <span className="text-caption text-text-primary font-medium">
                {SEND_STAGES[sendStageIdx]}
              </span>
            </div>
          ) : (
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
                Send audit notification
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
