interface VerdictBarProps {
  aiConfirmedCount: number;
  needsReviewCount: number;
  likelyNotCount: number;
}

// Top headline showing the 3 bucket counts in large numerals.
// Per Tufte (Pass C brainstorm Round 1): the 6/12/20 IS the data;
// surface it before the bucket rows so it lands in one fixation.
export default function VerdictBar({
  aiConfirmedCount,
  needsReviewCount,
  likelyNotCount,
}: VerdictBarProps) {
  // The headline shows only the two actionable buckets, so the right-hand cell
  // has to reconcile against THOSE, not against the full ledger. It used to read
  // "Total line items 38" beside 12 and 6, which invited the only arithmetic on
  // offer (12 + 6 = 18 ≠ 38) and read as a math error. Leading with the sub count
  // makes the two cells add up, and "of 38 line items" keeps the scale of what
  // the AI actually read.
  const total = aiConfirmedCount + needsReviewCount + likelyNotCount;
  const subTotal = aiConfirmedCount + needsReviewCount;
  return (
    <div className="bg-white rounded-lg border border-gray-100 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="grid grid-cols-2 gap-8 flex-1">
          <VerdictBarCell
            count={aiConfirmedCount}
            label="AI Confirmed"
            accentClass="text-accent-success"
            dotClass="bg-accent-success"
          />
          <VerdictBarCell
            count={needsReviewCount}
            label="Need Review"
            accentClass="text-amber-600"
            dotClass="bg-amber-500"
          />
        </div>
        <div className="pl-6 ml-6 border-l border-gray-100 text-right">
          <div className="text-caption text-text-label uppercase tracking-wider">
            Subcontractor payments
          </div>
          <div className="text-h2 font-semibold text-text-primary tabular-nums leading-tight">
            {subTotal}
          </div>
          <div className="text-caption text-text-label mt-0.5 tabular-nums">
            of {total} line items
          </div>
        </div>
      </div>
    </div>
  );
}

function VerdictBarCell({
  count,
  label,
  accentClass,
  dotClass,
}: {
  count: number;
  label: string;
  accentClass: string;
  dotClass: string;
}) {
  return (
    <div className="flex items-baseline gap-3">
      <span className={`w-2 h-2 rounded-full self-center ${dotClass}`} aria-hidden="true" />
      <div>
        <div
          key={count}
          className={`text-h2 font-semibold tabular-nums leading-tight inline-block ${accentClass} animate-[countBounce_350ms_ease-out]`}
        >
          {count}
        </div>
        <div className="text-caption text-text-label uppercase tracking-wider mt-0.5">{label}</div>
      </div>
    </div>
  );
}
