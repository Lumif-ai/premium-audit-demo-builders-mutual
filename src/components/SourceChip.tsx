import { SuggestionSource } from "../types";

interface SourceChipProps {
  source: SuggestionSource;
  onNavigate?: (source: SuggestionSource) => void;
}

function SourceIcon({ kind }: { kind: SuggestionSource["kind"] }) {
  const sizeProps = { className: "w-3.5 h-3.5 flex-shrink-0 opacity-70", fill: "none", stroke: "currentColor", strokeWidth: 2, viewBox: "0 0 24 24" } as const;
  switch (kind) {
    case "TRANSCRIPT":
      return (
        <svg {...sizeProps} aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
      );
    case "PAYROLL":
      return (
        <svg {...sizeProps} aria-hidden="true">
          <line x1="12" y1="20" x2="12" y2="10" />
          <line x1="18" y1="20" x2="18" y2="4" />
          <line x1="6" y1="20" x2="6" y2="16" />
        </svg>
      );
    case "MANUAL":
      return (
        <svg {...sizeProps} aria-hidden="true">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      );
    case "COI":
      return (
        <svg {...sizeProps} aria-hidden="true">
          <path d="M9 12l2 2 4-4M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    case "PRIOR_AUDIT":
      return (
        <svg {...sizeProps} aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
    case "DOCUMENT":
    default:
      return (
        <svg {...sizeProps} aria-hidden="true">
          <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
          <polyline points="13 2 13 9 20 9" />
        </svg>
      );
  }
}

export default function SourceChip({ source, onNavigate }: SourceChipProps) {
  const title = source.meta ? `Opens ${source.name} at ${source.meta}` : `Opens ${source.name}`;

  return (
    <button
      type="button"
      title={title}
      onClick={() => onNavigate?.(source)}
      className="source-chip group inline-flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-100 rounded-md text-caption font-medium text-text-secondary hover:bg-white hover:border-primary hover:text-primary transition-colors text-left w-full"
    >
      <SourceIcon kind={source.kind} />
      <span className="truncate">{source.name}</span>
      {source.meta && (
        <span className="text-text-label group-hover:text-primary/70 transition-colors text-[11px]">
          {source.meta}
        </span>
      )}
      <span className="ml-auto opacity-0 group-hover:opacity-70 transition-opacity">↗</span>
    </button>
  );
}
