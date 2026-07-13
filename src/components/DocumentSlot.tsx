import type { DocumentType } from "../types";

// ---------------------------------------------------------------------------
// Pass R — DocumentSlot primitive
//
// Single row component used in the Workbench Documents tab. Replaces three
// prior patterns (big upload cards / small doc rows / dashed pill) with a
// unified slot whose state drives the affordance:
//
//   parsed          → ✓ icon, green chip, metadata line (date · size)
//   missing         → ⚠ icon, warning bg + left border, inline [Upload]
//   empty-required  → cloud icon, primary bg + left border, inline [Upload]
//   empty-optional  → cloud icon, plain card, inline [Upload]
//   parsing         → spinner, "Parsing…" status
// ---------------------------------------------------------------------------

export type DocumentSlotState =
  | "parsed"
  | "missing"
  | "empty-required"
  | "empty-optional"
  | "parsing";

export interface DocumentSlotMetadata {
  receivedAt?: string;   // human-readable, e.g. "Jan 15, 2026"
  size?: string;         // human-readable, e.g. "2.4 MB"
  source?: string;       // e.g. "uploaded by JD"
}

interface DocumentSlotProps {
  title: string;
  type?: DocumentType | string;
  description?: string;            // shown for empty/missing states
  state: DocumentSlotState;
  metadata?: DocumentSlotMetadata; // shown for parsed state
  onUpload?: () => void;
  onClick?: () => void;            // for parsed: open preview
  isSelected?: boolean;
  uploadLabel?: string;            // action button text (default "Upload"); e.g. "Sync from ADP"
}

export default function DocumentSlot({
  title,
  type,
  description,
  state,
  metadata,
  onUpload,
  onClick,
  isSelected,
  uploadLabel = "Upload",
}: DocumentSlotProps) {
  const tone = stateTone(state);
  const isClickable = state === "parsed" && !!onClick;

  return (
    <div
      onClick={isClickable ? onClick : undefined}
      className={`
        relative flex items-center gap-3 px-4 py-3 rounded-lg border
        ${tone.border}
        ${tone.bg}
        ${isClickable ? "cursor-pointer hover:border-gray-300" : ""}
        ${isSelected ? "ring-2 ring-primary/30" : ""}
        transition-colors
      `}
    >
      {/* Left status indicator — coral bar for action-needed states */}
      {tone.leftBar && (
        <span
          className={`absolute left-0 top-2 bottom-2 w-1 rounded-r ${tone.leftBar}`}
          aria-hidden="true"
        />
      )}

      {/* Icon */}
      <span className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center ${tone.iconBg}`}>
        {state === "parsing" ? (
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
        ) : state === "missing" ? (
          <svg className={`w-4 h-4 ${tone.iconColor}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        ) : state === "parsed" ? (
          <svg className="w-4 h-4 text-accent-success" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        ) : (
          // empty states — upload icon
          <svg className={`w-4 h-4 ${tone.iconColor}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.9A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
        )}
      </span>

      {/* Title + meta/description */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h4 className="text-body font-medium text-text-primary truncate">{title}</h4>
          {type && (
            <span className="text-[10px] uppercase tracking-wider text-text-label font-medium">
              {type}
            </span>
          )}
        </div>
        {state === "parsed" && metadata ? (
          <div className="text-caption text-text-muted truncate">
            {[metadata.receivedAt, metadata.size, metadata.source].filter(Boolean).join(" · ")}
          </div>
        ) : (
          description && (
            <div className="text-caption text-text-muted truncate">{description}</div>
          )
        )}
        {state === "parsing" && (
          <div className="text-caption text-primary">Parsing…</div>
        )}
      </div>

      {/* Action / status on the right */}
      <div className="flex-shrink-0">
        {state === "parsed" && (
          <span className="text-[10px] uppercase tracking-wider px-2 py-1 rounded-full bg-accent-success/10 text-accent-success font-medium">
            PARSED
          </span>
        )}
        {state === "missing" && onUpload && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onUpload();
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-caption font-medium text-white bg-accent-warning rounded-md hover:bg-accent-warning/90 transition-colors"
          >
            Upload
          </button>
        )}
        {state === "empty-required" && onUpload && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onUpload();
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-caption font-medium text-white bg-primary rounded-md hover:bg-primary/90 transition-colors"
          >
            {uploadLabel}
          </button>
        )}
        {state === "empty-optional" && onUpload && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onUpload();
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-caption font-medium text-primary border border-primary/30 hover:border-primary hover:bg-primary/5 rounded-md transition-colors"
          >
            {uploadLabel}
          </button>
        )}
        {state === "parsing" && (
          <span className="text-[10px] uppercase tracking-wider text-primary font-medium">
            PARSING
          </span>
        )}
      </div>
    </div>
  );
}

// Visual tones per state — kept here so the variants stay in one place.
function stateTone(state: DocumentSlotState) {
  switch (state) {
    case "parsed":
      return {
        bg: "bg-white",
        border: "border-gray-200",
        leftBar: null as string | null,
        iconBg: "bg-accent-success/10",
        iconColor: "text-accent-success",
      };
    case "missing":
      return {
        bg: "bg-accent-warning/5",
        border: "border-accent-warning/30",
        leftBar: "bg-accent-warning",
        iconBg: "bg-accent-warning/10",
        iconColor: "text-accent-warning",
      };
    case "empty-required":
      return {
        bg: "bg-primary/5",
        border: "border-primary/30",
        leftBar: "bg-primary",
        iconBg: "bg-primary/10",
        iconColor: "text-primary",
      };
    case "empty-optional":
      return {
        bg: "bg-white",
        border: "border-gray-200",
        leftBar: null,
        iconBg: "bg-gray-100",
        iconColor: "text-text-muted",
      };
    case "parsing":
      return {
        bg: "bg-primary/5",
        border: "border-primary/30",
        leftBar: "bg-primary",
        iconBg: "bg-primary/10",
        iconColor: "text-primary",
      };
  }
}
