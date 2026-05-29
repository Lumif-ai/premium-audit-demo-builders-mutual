import { useEffect, useRef, useState } from "react";
import type { DisbursementBucketKey } from "../types";

interface RowActionsProps {
  currentBucket: DisbursementBucketKey;
  onMoveTo: (target: DisbursementBucketKey) => void;
  alwaysVisible?: boolean;       // if false, only shown on row hover
}

// Pass C.5 — hover-revealed "Move to..." dropdown.
// Present on EVERY row in EVERY bucket per Norman (uniform affordance).
// The auditor's escape hatch for AI miscategorizations.
const TARGET_OPTIONS: { key: DisbursementBucketKey; label: string }[] = [
  { key: "confirmedSubs", label: "AI Confirmed" },
  { key: "needsReview", label: "Needs Review" },
  { key: "likelyNotASub", label: "Likely Not a Sub" },
];

export default function RowActions({ currentBucket, onMoveTo, alwaysVisible = false }: RowActionsProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Click outside to close
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  return (
    <div
      ref={ref}
      className={`relative ${alwaysVisible ? "opacity-100" : "opacity-40 group-hover:opacity-100 focus-within:opacity-100"} transition-opacity`}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen(!open);
        }}
        className="px-1.5 py-0.5 rounded text-[11px] font-medium text-text-label hover:text-primary hover:bg-gray-50 transition-colors inline-flex items-center gap-1"
        aria-expanded={open}
        aria-label="Move row to another bucket"
      >
        Move to
        <svg className={`w-3 h-3 transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 z-30 min-w-[180px] bg-white rounded-lg shadow-lg border border-gray-100 py-1">
          {TARGET_OPTIONS.filter((opt) => opt.key !== currentBucket).map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onMoveTo(opt.key);
                setOpen(false);
              }}
              className="w-full text-left px-3 py-1.5 text-caption text-text-primary hover:bg-gray-50 transition-colors"
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
