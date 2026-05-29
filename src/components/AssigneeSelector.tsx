import { useState, useRef, useEffect } from "react";
import { Reviewer } from "../types";
import { reviewers, CURRENT_USER } from "../data/reviewers";

interface AssigneeSelectorProps {
  assignee: Reviewer | null; // null = unassigned (no review requested)
  onChange: (next: Reviewer | null) => void;
}

function Avatar({ initials, size = 18 }: { initials: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex items-center justify-center rounded-full bg-gray-200 text-text-secondary font-semibold text-[10px] flex-shrink-0"
      style={{ width: size, height: size }}
    >
      {initials}
    </span>
  );
}

export default function AssigneeSelector({ assignee, onChange }: AssigneeSelectorProps) {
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

  const isUnassigned = !assignee;
  const isCurrentUser = assignee?.id === CURRENT_USER.id;

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md border border-gray-200 bg-white hover:bg-gray-50 text-caption font-medium text-text-primary"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {isUnassigned ? (
          <>
            <svg className="w-3 h-3 text-text-label" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 7v5l3 2" />
            </svg>
            <span className="text-text-muted">Assign for review</span>
          </>
        ) : isCurrentUser ? (
          <>
            <Avatar initials={assignee.initials} />
            <span>You</span>
            <span className="text-text-label text-[11px]">· {assignee.role}</span>
          </>
        ) : (
          <>
            <Avatar initials={assignee.initials} />
            <span>{assignee.name}</span>
            <span className="text-text-label text-[11px]">· {assignee.role}</span>
          </>
        )}
        <svg className="w-3 h-3 text-text-label ml-0.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 top-full mt-1 z-30 w-64 bg-white border border-gray-200 rounded-md shadow-lg py-1"
        >
          <button
            type="button"
            onClick={() => { onChange(null); setOpen(false); }}
            className="w-full flex items-center gap-2 px-3 py-2 text-caption text-text-secondary hover:bg-gray-50 text-left"
          >
            <svg className="w-3.5 h-3.5 text-text-label" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
            </svg>
            Unassign (no review requested)
          </button>
          <div className="border-t border-gray-100 my-0.5" />
          {reviewers.map(r => {
            const isSelected = assignee?.id === r.id;
            const isSelf = r.id === CURRENT_USER.id;
            return (
              <button
                key={r.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => { onChange(r); setOpen(false); }}
                className={`w-full flex items-center gap-2 px-3 py-2 text-caption text-text-primary hover:bg-gray-50 text-left ${
                  isSelected ? "bg-primary/[0.04]" : ""
                }`}
              >
                <Avatar initials={r.initials} />
                <span className="flex-1">{isSelf ? "Jane Doe (you)" : r.name}</span>
                <span className="text-text-label text-[11px]">{r.role}</span>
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
