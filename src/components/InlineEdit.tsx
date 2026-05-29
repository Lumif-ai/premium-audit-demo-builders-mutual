import { useEffect, useRef, useState } from "react";

// ---------------------------------------------------------------------------
// Pass AA — InlineEdit primitive.
//
// Click-to-edit pattern: subtle dotted underline on hover signals
// editability; clicking switches to an input; Enter/blur commits; Esc
// cancels. Used throughout AuditReportPreview for the auditor-editable
// fields (person interviewed, ops description, payroll, sub rule %, audit
// completion date, auditor name).
//
// Three variants:
//   text       — single-line string
//   multiline  — multi-line string (textarea)
//   number     — non-negative number, formatted on display
//   date       — ISO date, displayed human-readable
// ---------------------------------------------------------------------------

type InlineEditCommon = {
  /** Whether the field is editable. When false, renders as plain text
   *  (used to lock the field after the report is issued). */
  editable?: boolean;
  /** Optional placeholder shown when the value is empty. */
  placeholder?: string;
  className?: string;
};

type InlineEditTextProps = InlineEditCommon & {
  variant: "text" | "multiline";
  value: string;
  onCommit: (next: string) => void;
};

type InlineEditNumberProps = InlineEditCommon & {
  variant: "number";
  value: number;
  onCommit: (next: number) => void;
  format?: (n: number) => string;
  min?: number;
  max?: number;
  step?: number;
};

type InlineEditDateProps = InlineEditCommon & {
  variant: "date";
  /** ISO date string. */
  value: string;
  onCommit: (nextIso: string) => void;
  /** Optional display formatter; defaults to "Month D, YYYY". */
  format?: (iso: string) => string;
};

export type InlineEditProps =
  | InlineEditTextProps
  | InlineEditNumberProps
  | InlineEditDateProps;

export default function InlineEdit(props: InlineEditProps) {
  const { editable = true, className } = props;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<string>(() => initialDraft(props));
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  // Re-seed draft if value changes externally and we're not actively editing.
  useEffect(() => {
    if (!editing) setDraft(initialDraft(props));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.variant === "number" ? props.value : null,
      props.variant === "text" || props.variant === "multiline" ? props.value : null,
      props.variant === "date" ? props.value : null]);

  // Auto-focus + select when entering edit mode.
  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      if (inputRef.current instanceof HTMLInputElement) {
        inputRef.current.select();
      }
    }
  }, [editing]);

  const commit = () => {
    if (props.variant === "number") {
      const num = Number(draft.replace(/[^0-9.\-]/g, ""));
      if (!Number.isNaN(num)) {
        const clamped = clamp(num, props.min, props.max);
        if (clamped !== props.value) props.onCommit(clamped);
      }
    } else if (props.variant === "date") {
      if (/^\d{4}-\d{2}-\d{2}$/.test(draft) && draft !== props.value) {
        props.onCommit(draft);
      }
    } else {
      const trimmed = draft;
      if (trimmed !== props.value) props.onCommit(trimmed);
    }
    setEditing(false);
  };

  const cancel = () => {
    setDraft(initialDraft(props));
    setEditing(false);
  };

  // ---- Read-only display ----
  if (!editable || !editing) {
    const display = displayValue(props);
    return (
      <span
        onClick={() => {
          if (editable) setEditing(true);
        }}
        className={[
          // Always-visible dashed underline + soft tint so the auditor can
          // see at a glance that the field is editable; coral on hover. The
          // `inline-edit-affordance` class lets the print stylesheet strip
          // the underline + tint from the exported PDF.
          editable
            ? "inline-edit-affordance cursor-text rounded-[3px] px-0.5 -mx-0.5 border-b border-dashed border-gray-300 bg-primary/[0.03] hover:bg-primary/10 hover:border-primary transition-colors"
            : "",
          !display ? "text-text-muted italic" : "",
          className ?? "",
        ].join(" ")}
        title={editable ? "Click to edit" : undefined}
      >
        {display || props.placeholder || "—"}
      </span>
    );
  }

  // ---- Editing input ----
  if (props.variant === "multiline") {
    return (
      <textarea
        ref={inputRef as React.RefObject<HTMLTextAreaElement>}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            cancel();
          }
          // Cmd/Ctrl+Enter commits; plain Enter inserts a newline.
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            commit();
          }
        }}
        rows={3}
        className={[
          "w-full px-2 py-1 border border-primary/40 rounded text-inherit font-inherit",
          "focus:outline-none focus:border-primary",
          className ?? "",
        ].join(" ")}
      />
    );
  }

  return (
    <input
      ref={inputRef as React.RefObject<HTMLInputElement>}
      type={props.variant === "date" ? "date" : props.variant === "number" ? "text" : "text"}
      inputMode={props.variant === "number" ? "decimal" : undefined}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          cancel();
        }
        if (e.key === "Enter") {
          e.preventDefault();
          commit();
        }
      }}
      className={[
        "px-1.5 py-0.5 border border-primary/40 rounded text-inherit",
        "focus:outline-none focus:border-primary",
        // Number inputs render right-aligned to match the cell.
        props.variant === "number" ? "text-right tabular-nums w-28" : "min-w-[180px]",
        className ?? "",
      ].join(" ")}
    />
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function initialDraft(props: InlineEditProps): string {
  if (props.variant === "number") {
    return String(props.value ?? 0);
  }
  if (props.variant === "date") {
    return props.value;
  }
  return props.value ?? "";
}

function displayValue(props: InlineEditProps): string {
  if (props.variant === "number") {
    if (props.format) return props.format(props.value);
    return props.value.toLocaleString("en-US");
  }
  if (props.variant === "date") {
    if (props.format) return props.format(props.value);
    if (!props.value) return "";
    try {
      return new Date(props.value).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return props.value;
    }
  }
  return props.value ?? "";
}

function clamp(n: number, min?: number, max?: number): number {
  if (typeof min === "number" && n < min) return min;
  if (typeof max === "number" && n > max) return max;
  return n;
}
