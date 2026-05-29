import { useEffect, useState } from "react";

interface SendPortalLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  insuredName: string;
  defaultEmail?: string;
}

type ModalState = "input" | "sending" | "sent";

// Brief 5-sec modal demo (Pass C Q7 decision = option b).
// Auditor sends a portal link to the insured. Pre-filled email, single Send button,
// fake-send checkmark, auto-close. No actual send flow.
export default function SendPortalLinkModal({
  isOpen,
  onClose,
  insuredName,
  defaultEmail = "",
}: SendPortalLinkModalProps) {
  const [state, setState] = useState<ModalState>("input");
  const [email, setEmail] = useState(defaultEmail);

  useEffect(() => {
    if (isOpen) {
      setState("input");
      setEmail(defaultEmail);
    }
  }, [isOpen, defaultEmail]);

  // Auto-close 1.2s after the checkmark appears.
  useEffect(() => {
    if (state === "sent") {
      const t = setTimeout(() => {
        onClose();
      }, 1200);
      return () => clearTimeout(t);
    }
  }, [state, onClose]);

  // Esc to close
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSend = () => {
    setState("sending");
    setTimeout(() => setState("sent"), 700);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="send-portal-link-title"
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl shadow-xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h3 id="send-portal-link-title" className="text-h3 font-semibold text-text-primary m-0">
              Send portal link to insured
            </h3>
            <p className="mt-1 text-caption text-text-muted">
              {insuredName} can upload the disbursement report directly.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-text-label hover:text-text-primary p-1 -mt-1 -mr-1"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="mt-5">
          <label className="block text-caption font-medium text-text-secondary mb-1.5" htmlFor="insured-email">
            Insured email
          </label>
          <input
            id="insured-email"
            type="email"
            className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-body text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={state !== "input"}
          />
        </div>

        <div className="mt-5 flex items-center justify-end gap-2">
          {state === "sent" ? (
            <div className="flex items-center gap-2 text-accent-success">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-body font-medium">Portal link sent</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleSend}
              disabled={state === "sending" || !email}
              className="px-4 py-2 rounded-lg bg-primary text-white text-body font-medium hover:bg-primary/90 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {state === "sending" ? "Sending..." : "Send"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
