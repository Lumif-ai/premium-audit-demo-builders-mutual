import { useState, useRef, useEffect } from "react";

interface AiReasoningPopoverProps {
  reasoning: string;
  manualCitation?: string;
}

export default function AiReasoningPopover({ reasoning, manualCitation }: AiReasoningPopoverProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="inline-flex items-center gap-1 text-caption font-medium text-primary hover:underline focus:outline-none focus:ring-2 focus:ring-primary/40 rounded"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Why this suggestion?
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="AI reasoning"
          className="absolute left-0 top-full mt-2 z-30 w-[22rem] max-w-[90vw] bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-caption text-text-primary"
        >
          <div className="flex items-start justify-between gap-2 mb-2">
            <span className="text-caption font-semibold text-text-primary">AI reasoning</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close reasoning"
              className="text-text-muted hover:text-text-primary"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <p className="text-caption text-text-muted leading-relaxed whitespace-pre-wrap">{reasoning}</p>
          {manualCitation && (
            <div className="mt-2 pt-2 border-t border-gray-100">
              <span className="text-caption text-text-label">Citation: </span>
              <span className="text-caption font-medium text-text-primary">{manualCitation}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
