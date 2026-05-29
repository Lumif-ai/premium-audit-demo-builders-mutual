import type { DisbursementBucketKey, DisbursementReport, RowMoveRecord } from "../types";
import BucketSection from "./BucketSection";

interface SubExtractionBucketsProps {
  report: DisbursementReport;
  onRowReview?: (rowId: string) => void;
  moves?: Map<string, RowMoveRecord>;
  onRowMoveTo?: (rowId: string, target: DisbursementBucketKey) => void;
}

function summarizeCategories(report: DisbursementReport): string {
  const classifications = report.buckets.likelyNotASub.rows.map((r) => r.aiClassification);
  const unique = Array.from(new Set(classifications)).slice(0, 4);
  return `Flagged as: ${unique.join(", ").toLowerCase()}`;
}

export default function SubExtractionBuckets({ report, onRowReview, moves, onRowMoveTo }: SubExtractionBucketsProps) {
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
      <BucketSection
        bucketKey="likelyNotASub"
        bucket={report.buckets.likelyNotASub}
        defaultCollapsed={true}
        previewCategories={summarizeCategories(report)}
        onRowReview={onRowReview}
        moves={moves}
        onRowMoveTo={onRowMoveTo}
      />
    </div>
  );
}
