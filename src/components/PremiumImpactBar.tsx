import { useMemo } from "react";
import type { DisbursementReport, DisbursementRow, RowMoveRecord } from "../types";
import { calculatePremiumImpact, extractPrimaryClassCode } from "../data/ncciRates";

interface PremiumImpactBarProps {
  report: DisbursementReport;
  moves: Map<string, RowMoveRecord>;
  rowIndex: Map<string, DisbursementRow>;
}

const currency = (n: number): string =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

// Premium impact estimate for a sub: payroll × class-code rate / 100.
// Pass H — Pass C brainstorm: pending = if-all-confirmed-without-COI upper bound;
// confirmed = sum of moves into AI Confirmed where row had no COI.
function rowPremium(row: DisbursementRow): number {
  return calculatePremiumImpact(row.totalPaid, extractPrimaryClassCode(row.suggestedClassCode));
}

export default function PremiumImpactBar({ report, moves, rowIndex }: PremiumImpactBarProps) {
  const { confirmedSum, pendingSum, pendingRowCount } = useMemo(() => {
    let confirmed = 0;
    // Confirmed-into-AI-Confirmed via manual move, where the row did NOT have COI
    moves.forEach((move) => {
      if (move.toBucket !== "confirmedSubs") return;
      const row = rowIndex.get(move.rowId);
      if (!row) return;
      // Treat coiOnFile !== true as "no COI" (covers undefined and false)
      if (row.coiOnFile === true) return;
      confirmed += rowPremium(row);
    });

    // Pending = Needs Review rows still in the bucket (not yet moved), no COI
    const movedIds = new Set(moves.keys());
    const pendingRows = report.buckets.needsReview.rows.filter(
      (r) => !movedIds.has(r.id) && r.coiOnFile !== true,
    );
    const pending = pendingRows.reduce((s, r) => s + rowPremium(r), 0);

    return { confirmedSum: confirmed, pendingSum: pending, pendingRowCount: pendingRows.length };
  }, [report, moves, rowIndex]);

  return (
    <div className="bg-white rounded-lg border border-gray-100 px-5 py-3">
      <div className="text-caption text-text-label uppercase tracking-wider mb-1.5">
        Premium impact from sub review
      </div>
      <div className="flex items-baseline gap-4 flex-wrap">
        <div className="flex items-baseline gap-2">
          <span
            key={confirmedSum}
            className={`text-h2 font-semibold tabular-nums leading-none inline-block ${confirmedSum > 0 ? "text-primary animate-[countBounce_350ms_ease-out]" : "text-text-primary"}`}
          >
            {confirmedSum > 0 ? "+" : ""}{currency(confirmedSum)}
          </span>
          <span className="text-caption text-text-secondary">confirmed</span>
        </div>
        <span className="text-text-label" aria-hidden="true">·</span>
        <div className="flex items-baseline gap-2">
          <span
            key={pendingSum}
            className="text-body font-medium tabular-nums leading-none text-text-secondary"
          >
            +{currency(pendingSum)}
          </span>
          <span className="text-caption text-text-label">pending ({pendingRowCount} {pendingRowCount === 1 ? "row" : "rows"})</span>
        </div>
      </div>
    </div>
  );
}
