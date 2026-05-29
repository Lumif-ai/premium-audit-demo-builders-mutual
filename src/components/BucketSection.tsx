import { useState, type ReactNode } from "react";
import type { DisbursementBucket, DisbursementBucketKey, DisbursementRow, RowMoveRecord } from "../types";
import BucketRow from "./BucketRow";

interface BucketSectionProps {
  bucketKey: DisbursementBucketKey;
  bucket: DisbursementBucket;
  defaultCollapsed?: boolean;
  onRowReview?: (rowId: string) => void;
  previewCategories?: string;
  moves?: Map<string, RowMoveRecord>;
  onRowMoveTo?: (rowId: string, target: DisbursementBucketKey) => void;
}

const currency = (n: number): string =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

// Visual treatments per Pass C brainstorm Round 1 / Schoger.
const STYLE_BY_BUCKET: Record<DisbursementBucketKey, { borderClass: string; bgClass: string; chipClass: string; chipDotClass: string }> = {
  confirmedSubs: {
    borderClass: "border-l-4 border-l-accent-success",
    bgClass: "bg-white",
    chipClass: "text-accent-success bg-accent-success/10",
    chipDotClass: "bg-accent-success",
  },
  needsReview: {
    borderClass: "border-l-4 border-l-amber-500",
    bgClass: "bg-amber-50/30",
    chipClass: "text-amber-700 bg-amber-100",
    chipDotClass: "bg-amber-500",
  },
  likelyNotASub: {
    borderClass: "border-l-4 border-l-gray-300",
    bgClass: "bg-white",
    chipClass: "text-text-secondary bg-gray-100",
    chipDotClass: "bg-gray-400",
  },
};

export default function BucketSection({
  bucketKey,
  bucket,
  defaultCollapsed = false,
  onRowReview,
  previewCategories,
  moves,
  onRowMoveTo,
}: BucketSectionProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const style = STYLE_BY_BUCKET[bucketKey];

  return (
    <section
      className={`rounded-lg border border-gray-100 overflow-hidden ${style.borderClass} ${style.bgClass}`}
    >
      <header
        className={`flex items-center gap-3 px-4 py-3 ${defaultCollapsed ? "cursor-pointer hover:bg-gray-50/50" : ""}`}
        onClick={() => (defaultCollapsed ? setCollapsed(!collapsed) : undefined)}
        role={defaultCollapsed ? "button" : undefined}
        aria-expanded={defaultCollapsed ? !collapsed : undefined}
      >
        <span
          key={bucket.count}
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-caption font-semibold ${style.chipClass} animate-[countBounce_350ms_ease-out]`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${style.chipDotClass}`} aria-hidden="true" />
          {bucket.count}
        </span>
        <div className="flex-1 min-w-0">
          <h4 className="text-body font-semibold text-text-primary m-0">{bucket.label}</h4>
          {(collapsed || !bucket.subtitle) && previewCategories && (
            <p className="text-[11px] text-text-label mt-0.5 truncate">{previewCategories}</p>
          )}
          {!collapsed && bucket.subtitle && (
            <p className="text-[11px] text-text-label mt-0.5">{bucket.subtitle}</p>
          )}
        </div>
        <div className="text-right tabular-nums text-caption text-text-secondary flex-shrink-0">
          {currency(bucket.totalPayments)}
        </div>
        {defaultCollapsed && (
          <span className="text-text-label flex-shrink-0" aria-hidden="true">
            <svg
              className={`w-4 h-4 transition-transform ${collapsed ? "" : "rotate-180"}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </span>
        )}
      </header>

      {!collapsed && (
        <BucketBody
          rows={bucket.rows}
          bucketKey={bucketKey}
          onRowReview={onRowReview}
          moves={moves}
          onRowMoveTo={onRowMoveTo}
        />
      )}
    </section>
  );
}

function BucketBody({
  rows,
  bucketKey,
  onRowReview,
  moves,
  onRowMoveTo,
}: {
  rows: DisbursementRow[];
  bucketKey: DisbursementBucketKey;
  onRowReview?: (rowId: string) => void;
  moves?: Map<string, RowMoveRecord>;
  onRowMoveTo?: (rowId: string, target: DisbursementBucketKey) => void;
}): ReactNode {
  return (
    <div className="bg-white border-t border-gray-100">
      {rows.map((row) => (
        <BucketRow
          key={row.id}
          row={row}
          bucket={bucketKey}
          moveRecord={moves?.get(row.id)}
          onReviewClick={onRowReview}
          onMoveTo={onRowMoveTo}
        />
      ))}
    </div>
  );
}
