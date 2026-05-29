import type { DisbursementRow, DisbursementBucketKey, RowMoveRecord } from "../types";
import ConfidenceChip from "./ConfidenceChip";
import AiAttributionStamp from "./AiAttributionStamp";
import RowActions from "./RowActions";

interface BucketRowProps {
  row: DisbursementRow;
  bucket: DisbursementBucketKey;
  moveRecord?: RowMoveRecord;          // present iff this row has been manually moved
  onReviewClick?: (rowId: string) => void;
  onMoveTo?: (rowId: string, target: DisbursementBucketKey) => void;
}

const currency = (n: number): string =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

// Borderline confidence values worth surfacing as a chip per row.
// Per Schoger / brainstorm: ConfidenceChip is visual noise unless the
// value is genuinely borderline within the bucket consensus.
function shouldShowConfidence(row: DisbursementRow, bucket: DisbursementBucketKey): boolean {
  if (bucket === "needsReview") {
    return row.confidence >= 75 || row.confidence < 65;
  }
  if (bucket === "confirmedSubs") {
    return row.confidence < 95;
  }
  return false;
}

export default function BucketRow({ row, bucket, moveRecord, onReviewClick, onMoveTo }: BucketRowProps) {
  const showChip = shouldShowConfidence(row, bucket);
  const isCompact = bucket === "confirmedSubs" || bucket === "likelyNotASub";
  const hasMoved = !!moveRecord;
  // Cross-bucket move (Likely Not → AI Confirmed) gets a different verb than
  // same-source confirm (Needs Review → AI Confirmed).
  const isCrossBucketMove =
    hasMoved &&
    !(moveRecord.fromBucket === "needsReview" && moveRecord.toBucket === "confirmedSubs");

  return (
    <div
      className={`group flex items-center gap-3 ${isCompact ? "py-2.5 px-4" : "py-3 px-4"} border-b border-gray-100 last:border-b-0 hover:bg-gray-50/50 transition-colors ${
        hasMoved ? "animate-[slideInDown_280ms_ease-out]" : ""
      }`}
      data-row-id={row.id}
    >
      {/* Vendor + classification + (if moved) attribution */}
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="text-body font-medium text-text-primary truncate">{row.vendor}</span>
          {showChip && !hasMoved && (
            <span className="flex-shrink-0">
              <ConfidenceChip
                confidence={row.confidence}
                label={row.confidenceLabel}
              />
            </span>
          )}
          {hasMoved && (
            <span className="flex-shrink-0">
              <AiAttributionStamp
                reviewedBy={moveRecord.movedBy}
                reviewedAt={moveRecord.movedAt}
                variant={isCrossBucketMove ? "moved-inline" : "inline"}
              />
            </span>
          )}
        </div>
        <div className="text-[11px] text-text-label mt-0.5 flex items-center gap-1.5 flex-wrap">
          {hasMoved ? (
            // After a move, show the AI's original classification preserved as subscript
            // per brainstorm D4.2: "AI's original classification preserved as subscript"
            <span className="text-text-secondary">
              AI: {moveRecord.originalConfidence}% &middot; {moveRecord.originalBucketLabel}
            </span>
          ) : (
            <>
              <span>{row.aiClassification}</span>
              {row.payments && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    {row.payments} payment{row.payments === 1 ? "" : "s"}
                    {row.frequency ? ` (${row.frequency.toLowerCase()})` : ""}
                  </span>
                </>
              )}
              {row.coiOnFile === true && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-accent-success">COI on file</span>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* Amount */}
      <div className="text-right tabular-nums text-body font-medium text-text-primary w-28 flex-shrink-0">
        {currency(row.totalPaid)}
      </div>

      {/* Primary action (Needs Review only, and only if not already moved) */}
      {bucket === "needsReview" && !hasMoved && (
        <button
          type="button"
          onClick={() => onReviewClick?.(row.id)}
          className="ml-3 px-3 py-1.5 rounded-md text-caption font-medium text-primary border border-primary/30 hover:bg-primary/5 transition-colors flex-shrink-0"
        >
          Review
        </button>
      )}

      {/* Hover-revealed "Move to..." dropdown — uniform across all buckets per Norman */}
      {onMoveTo && !hasMoved && (
        <RowActions
          currentBucket={bucket}
          onMoveTo={(target) => onMoveTo(row.id, target)}
        />
      )}
    </div>
  );
}
