interface ProposedAuditResultCardProps {
  writtenPremium: number;
  identifiedTotal: number;
  confirmedTotal: number;
  identifiedCount: number;
  confirmedCount: number;
}

const currency = (n: number): string =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export default function ProposedAuditResultCard({
  writtenPremium,
  identifiedTotal,
  confirmedTotal,
  identifiedCount,
  confirmedCount,
}: ProposedAuditResultCardProps) {
  const pendingTotal = Math.max(identifiedTotal - confirmedTotal, 0);
  const pendingCount = Math.max(identifiedCount - confirmedCount, 0);
  const finalPremium = writtenPremium + confirmedTotal;
  // Use count rather than total so zero-impact findings (e.g. OCIP reductions
  // where suggestedImpact is 0 pending auditor review) still surface.
  const hasIdentified = identifiedCount > 0;

  return (
    <div className="bg-white rounded-lg border border-gray-100 shadow-sm p-4">
      <div className="text-caption text-text-label uppercase tracking-wider mb-3">
        Proposed Audit Result
      </div>

      {/* Written Premium baseline */}
      <div className="flex items-baseline justify-between mb-3">
        <span className="text-caption text-text-secondary">Written Premium</span>
        <span className="text-body font-medium tabular-nums text-text-primary">
          {currency(writtenPremium)}
        </span>
      </div>

      {/* Premium Identified (the AI wedge) */}
      {hasIdentified ? (
        <div className="mb-3 pb-3 border-b border-gray-100">
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-caption font-semibold text-text-primary">Premium Identified</span>
            <span
              key={identifiedTotal}
              className="text-body font-semibold tabular-nums text-primary animate-[countBounce_350ms_ease-out]"
            >
              +{currency(identifiedTotal)}
            </span>
          </div>

          {/* Confirmed */}
          <div className="flex items-baseline justify-between pl-3 mb-1">
            <span className="text-caption text-text-secondary flex items-center gap-1.5">
              <span className="text-accent-success" aria-hidden="true">✓</span>
              <span>Confirmed</span>
              <span className="text-text-label">({confirmedCount})</span>
            </span>
            <span
              key={`confirmed-${confirmedTotal}`}
              className={`text-caption tabular-nums ${confirmedTotal > 0 ? "text-accent-success font-medium animate-[countBounce_350ms_ease-out]" : "text-text-label"}`}
            >
              +{currency(confirmedTotal)}
            </span>
          </div>

          {/* Pending */}
          <div className="flex items-baseline justify-between pl-3">
            <span className="text-caption text-text-secondary flex items-center gap-1.5">
              <span className="text-text-label" aria-hidden="true">⌛</span>
              <span>Pending</span>
              <span className="text-text-label">({pendingCount})</span>
            </span>
            <span
              key={`pending-${pendingTotal}`}
              className="text-caption tabular-nums text-text-secondary"
            >
              +{currency(pendingTotal)}
            </span>
          </div>
        </div>
      ) : (
        <div className="text-[11px] text-text-label italic mb-3">
          No AI findings yet. Findings appear here as the AI surfaces them.
        </div>
      )}

      {/* Final Premium (Written + Confirmed) */}
      <div className="flex items-baseline justify-between">
        <span className="text-caption font-semibold text-text-primary">Final (so far)</span>
        <span
          key={finalPremium}
          className="text-h3 font-bold tabular-nums text-text-primary animate-[countBounce_350ms_ease-out]"
        >
          {currency(finalPremium)}
        </span>
      </div>
    </div>
  );
}
