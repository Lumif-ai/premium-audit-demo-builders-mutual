interface AiAttributionStampProps {
  reviewedBy: string;
  reviewedAt: string;            // ISO timestamp
  variant?: "accepted" | "edited" | "inline" | "moved-inline";
}

function formatTimeShort(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

// Pass A: full pill variants (accepted / edited).
// Pass C.4: compact "inline" variant for row-level attribution
//           Format: `✓ Confirmed · JD · 2:18 PM` or `✓ Moved by JD · 2:19 PM`.
export default function AiAttributionStamp({
  reviewedBy,
  reviewedAt,
  variant = "accepted",
}: AiAttributionStampProps) {
  if (variant === "inline" || variant === "moved-inline") {
    const verb = variant === "moved-inline" ? "Moved by" : "Confirmed";
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-accent-success">
        <svg className="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
        </svg>
        {variant === "moved-inline" ? (
          <span>{verb} <span className="font-semibold">{reviewedBy}</span> &middot; {formatTimeShort(reviewedAt)}</span>
        ) : (
          <span>{verb} &middot; <span className="font-semibold">{reviewedBy}</span> &middot; {formatTimeShort(reviewedAt)}</span>
        )}
      </span>
    );
  }

  const verb = variant === "accepted" ? "Reviewed and accepted by" : "Edited by";
  return (
    <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-accent-success/10 text-accent-success border border-accent-success/20 text-caption font-medium">
      <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
      <span>
        {verb} <span className="font-semibold">{reviewedBy}</span> &middot; {formatTimeShort(reviewedAt)}
      </span>
    </div>
  );
}
