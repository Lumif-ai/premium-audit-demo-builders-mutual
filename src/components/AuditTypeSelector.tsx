import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Audit, AuditType } from "../types";

// ---------------------------------------------------------------------------
// Pass U — Audit type selector.
//
// Replaces the static "Audit Type" label on AuditOverview with a click-to-
// edit chip + dropdown. Three options: Virtual / Field / Self-service.
// Tooltip explains the AI-assisted provenance so the auditor knows the
// initial value was predicted, not hard-coded.
// ---------------------------------------------------------------------------

function labelFor(t: AuditType): string {
  switch (t) {
    case "VIRTUAL":
      return "Virtual";
    case "FIELD":
      return "Field";
    case "SELF_SERVICE":
      return "Self-service";
  }
}

const OPTIONS: { value: AuditType; label: string; description: string; icon: JSX.Element }[] = [
  {
    value: "VIRTUAL",
    label: "Virtual",
    description: "Live call with the insured. Teams or Zoom recording is the primary evidence.",
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    value: "FIELD",
    label: "Field",
    description: "On-site visit by the auditor. Field notes upload is required to generate findings.",
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    value: "SELF_SERVICE",
    label: "Self-service",
    description: "Insured emails records back. No auditor call or site visit; suited to small, clean accounts.",
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12V8a4 4 0 10-8 0v4M5 12h14l-1 8H6l-1-8z" />
      </svg>
    ),
  },
];

interface AuditTypeSelectorProps {
  value: AuditType;
  onChange: (next: AuditType) => void;
  /** When true, hides the AI-provenance tooltip (e.g. status is no longer NOT_STARTED). */
  hideProvenance?: boolean;
  /** Per-audit AI recommendation surfaced in the tooltip. When omitted the
   *  tooltip falls back to a generic explanation. */
  recommendation?: NonNullable<Audit["auditTypeRecommendation"]>;
  /** Compact rendering for tight layouts (e.g. bulk modal rows). */
  size?: "default" | "sm";
}

export default function AuditTypeSelector({
  value,
  onChange,
  hideProvenance,
  recommendation,
  size = "default",
}: AuditTypeSelectorProps) {
  const compact = size === "sm";
  const auditorOverrode =
    recommendation !== undefined && value !== recommendation.recommendedType;
  const [open, setOpen] = useState(false);
  const [showTip, setShowTip] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuRect, setMenuRect] = useState<{ top: number; left: number; openUp: boolean } | null>(
    null,
  );

  // Pass W — Position the portaled dropdown relative to the trigger every
  // time it opens, and recompute on scroll / resize. Flips upward if the
  // trigger is too close to the viewport bottom.
  useLayoutEffect(() => {
    if (!open) {
      setMenuRect(null);
      return;
    }
    const reposition = () => {
      const trigger = triggerRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const menuHeight = menuRef.current?.offsetHeight ?? 320; // approximate before mount
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUp = spaceBelow < menuHeight + 16 && rect.top > menuHeight + 16;
      const top = openUp ? rect.top - menuHeight - 6 : rect.bottom + 6;
      setMenuRect({ top, left: rect.left, openUp });
    };
    reposition();
    window.addEventListener("scroll", reposition, true);
    window.addEventListener("resize", reposition);
    return () => {
      window.removeEventListener("scroll", reposition, true);
      window.removeEventListener("resize", reposition);
    };
  }, [open]);

  // Close dropdown on outside click / Esc.
  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const inWrapper = wrapperRef.current?.contains(target);
      const inMenu = menuRef.current?.contains(target);
      if (!inWrapper && !inMenu) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = OPTIONS.find((o) => o.value === value) ?? OPTIONS[0];

  return (
    <div className="relative inline-flex items-center gap-2" ref={wrapperRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={[
          "inline-flex items-center gap-2 rounded-md border font-medium transition-colors",
          compact ? "px-2 py-1 text-caption" : "px-3 py-1.5 text-body",
          open
            ? "border-primary bg-primary/5 text-primary"
            : "border-gray-200 bg-white text-text-primary hover:border-primary/40 hover:bg-primary/[0.03]",
        ].join(" ")}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className={open ? "text-primary" : "text-text-muted"}>{current.icon}</span>
        <span>{current.label}</span>
        {auditorOverrode && (
          <span className="text-[9px] uppercase tracking-wider text-primary font-semibold">
            overridden
          </span>
        )}
        <svg
          className={`w-3.5 h-3.5 text-text-muted transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* AI-provenance info icon */}
      {!hideProvenance && (
        <div
          className="relative"
          onMouseEnter={() => setShowTip(true)}
          onMouseLeave={() => setShowTip(false)}
        >
          <button
            type="button"
            aria-label="How was this set?"
            className="w-5 h-5 rounded-full bg-gray-100 text-text-muted hover:bg-gray-200 hover:text-text-primary flex items-center justify-center transition-colors"
            onClick={() => setShowTip((v) => !v)}
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
          {showTip && (
            <div className="absolute left-7 top-1/2 -translate-y-1/2 z-20 w-80 px-3 py-2.5 rounded-md bg-text-primary text-white text-caption shadow-lg leading-relaxed">
              {recommendation ? (
                <>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold">
                      AI suggested {labelFor(recommendation.recommendedType)}
                    </span>
                    {typeof recommendation.confidence === "number" && (
                      <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/15">
                        {recommendation.confidence}% confidence
                      </span>
                    )}
                  </div>
                  <div className="text-white/90">{recommendation.reasoning}</div>
                  {auditorOverrode && (
                    <div className="mt-1.5 pt-1.5 border-t border-white/15 text-white/80 italic">
                      Auditor overrode to {labelFor(value)}.
                    </div>
                  )}
                  <div className="mt-1.5 text-white/60 text-[11px]">
                    Auditor can change at any time.
                  </div>
                </>
              ) : (
                <>
                  <span className="font-medium">AI suggested this audit type</span> based on
                  policy class, premium size, and prior audit cleanliness. The auditor can
                  override at any time.
                </>
              )}
              <span className="absolute right-full top-1/2 -translate-y-1/2 border-y-4 border-y-transparent border-r-4 border-r-text-primary" />
            </div>
          )}
        </div>
      )}

      {open && createPortal(
        <div
          ref={menuRef}
          role="listbox"
          style={{
            position: "fixed",
            top: menuRect?.top ?? -9999,
            left: menuRect?.left ?? -9999,
            visibility: menuRect ? "visible" : "hidden",
          }}
          className="z-[100] w-80 bg-white border border-gray-200 rounded-lg shadow-xl overflow-hidden"
        >
          {OPTIONS.map((opt) => {
            const selected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  if (opt.value !== value) onChange(opt.value);
                  setOpen(false);
                }}
                className={[
                  "w-full text-left px-3 py-2.5 flex items-start gap-3 transition-colors",
                  selected ? "bg-primary/5" : "hover:bg-gray-50",
                ].join(" ")}
              >
                <span
                  className={`flex-shrink-0 mt-0.5 ${selected ? "text-primary" : "text-text-muted"}`}
                >
                  {opt.icon}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="flex items-center gap-2">
                    <span
                      className={`text-body font-medium ${
                        selected ? "text-primary" : "text-text-primary"
                      }`}
                    >
                      {opt.label}
                    </span>
                    {selected && (
                      <svg
                        className="w-4 h-4 text-primary"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2.5}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    )}
                  </span>
                  <span className="block mt-0.5 text-caption text-text-muted">
                    {opt.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>,
        document.body,
      )}
    </div>
  );
}
