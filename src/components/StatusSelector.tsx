import { useState, useRef, useEffect } from "react";

export type SuggestionStatus = "pending" | "in-progress" | "accepted" | "dismissed";

interface StatusSelectorProps {
  status: SuggestionStatus;
  canAccept: boolean; // false when no impact entered (Accepted choice will be disabled)
  onChange: (next: SuggestionStatus) => void;
}

interface StatusOption {
  value: SuggestionStatus;
  label: string;
  dotCls: string;
  pillCls: string;
}

const STATUS_OPTIONS: StatusOption[] = [
  { value: "pending", label: "Pending review", dotCls: "bg-gray-300", pillCls: "bg-gray-50 text-gray-600" },
  { value: "in-progress", label: "In progress", dotCls: "bg-blue-500", pillCls: "bg-blue-50 text-blue-700" },
  { value: "accepted", label: "Accepted", dotCls: "bg-accent-success", pillCls: "bg-green-50 text-green-700" },
  { value: "dismissed", label: "Dismissed", dotCls: "bg-gray-400", pillCls: "bg-gray-100 text-gray-600" },
];

function findOption(s: SuggestionStatus): StatusOption {
  return STATUS_OPTIONS.find(o => o.value === s) ?? STATUS_OPTIONS[0];
}

export default function StatusSelector({ status, canAccept, onChange }: StatusSelectorProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  const current = findOption(status);

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md border border-gray-200 bg-white hover:bg-gray-50 text-caption font-medium`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${current.dotCls}`} aria-hidden="true" />
        <span>{current.label}</span>
        <svg className="w-3 h-3 text-text-label" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div role="listbox" className="absolute left-0 top-full mt-1 z-30 w-56 bg-white border border-gray-200 rounded-md shadow-lg py-1">
          {STATUS_OPTIONS.map(opt => {
            const isSelected = opt.value === status;
            const isAcceptedOption = opt.value === "accepted";
            const isDisabled = isAcceptedOption && !canAccept;
            const labelText = isDisabled
              ? `${opt.label} (enter impact first)`
              : opt.label;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                disabled={isDisabled}
                onClick={() => {
                  if (isDisabled) return;
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center gap-2 px-3 py-2 text-caption text-left ${
                  isDisabled ? "text-text-disabled cursor-not-allowed" : "text-text-primary hover:bg-gray-50"
                } ${isSelected ? "bg-primary/[0.04]" : ""}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${opt.dotCls}`} aria-hidden="true" />
                <span className="flex-1">{labelText}</span>
                {isSelected && (
                  <svg className="w-3.5 h-3.5 text-primary" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
