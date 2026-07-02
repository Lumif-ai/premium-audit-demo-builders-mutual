import type { DisbursementBucketKey, DisbursementReport, RowMoveRecord } from "../types";
import BucketSection from "./BucketSection";

interface SubExtractionBucketsProps {
  report: DisbursementReport;
  onRowReview?: (rowId: string) => void;
  moves?: Map<string, RowMoveRecord>;
  onRowMoveTo?: (rowId: string, target: DisbursementBucketKey) => void;
}

export default function SubExtractionBuckets({ report, onRowReview, moves, onRowMoveTo }: SubExtractionBucketsProps) {
  // The "Likely Not a Sub" bucket is intentionally not rendered as its own
  // expandable section: the auditor already has full move-control over every
  // row (called out in the voiceover), so surfacing the low-value bucket plus
  // a demonstrative move added screen time without new signal. Its count still
  // appears in the VerdictBar headline, and the underlying data still backs the
  // premium-impact math in DisbursementExtractor.
  return (
    <div className="space-y-3">
      <BucketSection
        bucketKey="confirmedSubs"
        bucket={report.buckets.confirmedSubs}
        onRowReview={onRowReview}
        moves={moves}
        onRowMoveTo={onRowMoveTo}
      />
      <BucketSection
        bucketKey="needsReview"
        bucket={report.buckets.needsReview}
        onRowReview={onRowReview}
        moves={moves}
        onRowMoveTo={onRowMoveTo}
      />
    </div>
  );
}
