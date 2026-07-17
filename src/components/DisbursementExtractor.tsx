import { useMemo, useState } from "react";
import IngestionStageLoader from "./IngestionStageLoader";
import VerdictBar from "./VerdictBar";
import PremiumImpactBar from "./PremiumImpactBar";
import SubExtractionBuckets from "./SubExtractionBuckets";
import DisbursementSourcePanel from "./DisbursementSourcePanel";
import { acmeDisbursement } from "../data/acmeDisbursement";
import type {
  DisbursementBucket,
  DisbursementBucketKey,
  DisbursementReport,
  DisbursementRow,
  RowMoveRecord,
} from "../types";

// Pass O — extractor state is now lifted to Workbench so the Documents tab
// owns the upload affordance and other tabs (AI Review umbrella, Subcontractors)
// can react to the same single source of truth.
export type ExtractorState = "empty" | "loading" | "loaded";

interface DisbursementExtractorProps {
  auditId: string;
  state: ExtractorState;
  onStateChange: (next: ExtractorState) => void;
  // Controlled: parent (Workbench) owns moves state so other surfaces can read it.
  subMoves: Map<string, RowMoveRecord>;
  onAddMove: (record: RowMoveRecord) => void;
  onClearMoves: () => void;
  // Called when the empty-state notice's "Go to Documents" link is clicked.
  onGoToDocuments?: () => void;
}

const STAGES = [
  "Connecting to QuickBooks...",
  "Pulling cash-disbursements / check register...",
  "Matching vendors & checking COIs...",
  "Categorizing by confidence...",
];

const REVIEWER_INITIALS = "JD";

const sumPaid = (rows: DisbursementRow[]): number => rows.reduce((s, r) => s + r.totalPaid, 0);

function deriveReport(
  fixture: DisbursementReport,
  moves: Map<string, RowMoveRecord>,
  rowIndex: Map<string, DisbursementRow>,
): DisbursementReport {
  const movedRowIds = new Set(moves.keys());
  const filterOriginal = (rows: DisbursementRow[]) => rows.filter((r) => !movedRowIds.has(r.id));

  const buckets: Record<DisbursementBucketKey, DisbursementRow[]> = {
    confirmedSubs: filterOriginal(fixture.buckets.confirmedSubs.rows),
    needsReview: filterOriginal(fixture.buckets.needsReview.rows),
    likelyNotASub: filterOriginal(fixture.buckets.likelyNotASub.rows),
  };

  moves.forEach((move) => {
    const row = rowIndex.get(move.rowId);
    if (!row) return;
    buckets[move.toBucket].push(row);
  });

  const buildBucket = (key: DisbursementBucketKey, rows: DisbursementRow[]): DisbursementBucket => ({
    ...fixture.buckets[key],
    rows,
    count: rows.length,
    totalPayments: sumPaid(rows),
  });

  return {
    ...fixture,
    buckets: {
      confirmedSubs: buildBucket("confirmedSubs", buckets.confirmedSubs),
      needsReview: buildBucket("needsReview", buckets.needsReview),
      likelyNotASub: buildBucket("likelyNotASub", buckets.likelyNotASub),
    },
  };
}

const ORIGINAL_LABEL_BY_BUCKET: Record<DisbursementBucketKey, string> = {
  confirmedSubs: "AI Confirmed",
  needsReview: "Needs Review",
  likelyNotASub: "Likely Not Sub",
};

function findOriginalBucket(
  fixture: DisbursementReport,
  rowId: string,
): DisbursementBucketKey | null {
  if (fixture.buckets.confirmedSubs.rows.some((r) => r.id === rowId)) return "confirmedSubs";
  if (fixture.buckets.needsReview.rows.some((r) => r.id === rowId)) return "needsReview";
  if (fixture.buckets.likelyNotASub.rows.some((r) => r.id === rowId)) return "likelyNotASub";
  return null;
}

export default function DisbursementExtractor({
  auditId,
  state,
  onStateChange,
  subMoves,
  onAddMove,
  onClearMoves,
  onGoToDocuments,
}: DisbursementExtractorProps) {
  // Subs tab is now a pure view: state lives in Workbench. We only own the
  // ephemeral row-selection state for the source panel slide-in.
  // onClearMoves is plumbed through for future use (manual move reset) but no
  // longer wired to a UI button per Pass O (Reset removed per user direction).
  void onClearMoves;
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);

  const fixture = auditId === "audit-1" ? acmeDisbursement : null;

  const rowIndex = useMemo(() => {
    if (!fixture) return new Map<string, DisbursementRow>();
    const map = new Map<string, DisbursementRow>();
    fixture.buckets.confirmedSubs.rows.forEach((r) => map.set(r.id, r));
    fixture.buckets.needsReview.rows.forEach((r) => map.set(r.id, r));
    fixture.buckets.likelyNotASub.rows.forEach((r) => map.set(r.id, r));
    return map;
  }, [fixture]);

  const derivedReport = useMemo(() => {
    if (!fixture) return null;
    return deriveReport(fixture, subMoves, rowIndex);
  }, [fixture, subMoves, rowIndex]);

  const selectedRow = selectedRowId ? rowIndex.get(selectedRowId) ?? null : null;

  const handleLoaderComplete = () => onStateChange("loaded");

  const handleRowReview = (rowId: string) => setSelectedRowId(rowId);
  const handlePanelClose = () => setSelectedRowId(null);

  const moveRow = (rowId: string, toBucket: DisbursementBucketKey) => {
    if (!fixture) return;
    const fromBucket = findOriginalBucket(fixture, rowId);
    if (!fromBucket || fromBucket === toBucket) {
      setSelectedRowId(null);
      return;
    }
    const row = rowIndex.get(rowId);
    if (!row) return;

    onAddMove({
      rowId,
      fromBucket,
      toBucket,
      movedBy: REVIEWER_INITIALS,
      movedAt: new Date().toISOString(),
      originalConfidence: row.confidence,
      originalBucketLabel: ORIGINAL_LABEL_BY_BUCKET[fromBucket],
    });
    setSelectedRowId(null);
  };

  const handleConfirm = (rowId: string) => moveRow(rowId, "confirmedSubs");
  const handleMarkNotSub = (rowId: string) => moveRow(rowId, "likelyNotASub");

  return (
    <div className="space-y-4">
      {state === "empty" && (
        <div className="bg-gray-50 rounded-lg border border-gray-200 px-6 py-10 text-center">
          <div className="w-12 h-12 mx-auto rounded-full bg-gray-100 flex items-center justify-center mb-3" aria-hidden="true">
            <svg className="w-6 h-6 text-text-label" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-body font-semibold text-text-primary mb-1">
            Disbursement data not yet extracted
          </h3>
          <p className="text-caption text-text-muted mb-4 max-w-md mx-auto">
            AI will surface subcontractor findings here once the check register has been ingested.
          </p>
          {onGoToDocuments && (
            <button
              type="button"
              onClick={onGoToDocuments}
              className="inline-flex items-center gap-1 text-caption text-primary hover:underline font-medium"
            >
              Upload report in the Documents tab
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}
        </div>
      )}

      {state === "loading" && (
        <IngestionStageLoader
          stages={STAGES}
          totalDurationMs={8000}
          onComplete={handleLoaderComplete}
        />
      )}

      {state === "loaded" && derivedReport && fixture && (
        <div className="space-y-3 animate-[fadeIn_400ms_ease-out]">
          <PremiumImpactBar report={fixture} moves={subMoves} rowIndex={rowIndex} />
          <VerdictBar
            aiConfirmedCount={derivedReport.buckets.confirmedSubs.count}
            needsReviewCount={derivedReport.buckets.needsReview.count}
            likelyNotCount={derivedReport.buckets.likelyNotASub.count}
          />
          <SubExtractionBuckets
            report={derivedReport}
            onRowReview={handleRowReview}
            moves={subMoves}
            onRowMoveTo={moveRow}
          />
        </div>
      )}

      <DisbursementSourcePanel
        row={selectedRow}
        isOpen={selectedRow !== null}
        onClose={handlePanelClose}
        onConfirm={handleConfirm}
        onMarkNotSub={handleMarkNotSub}
      />
    </div>
  );
}
