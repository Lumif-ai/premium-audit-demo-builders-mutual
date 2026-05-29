interface DisbursementUploadCtaProps {
  /** Supporting line under the title — varies by surface (Overview vs Workbench). */
  description: string;
  /** Button label, e.g. "Open Workbench" or "Go to Documents". */
  ctaLabel: string;
  onCta: () => void;
  title?: string;
}

/**
 * Pass AC (finding #6) — single source for the "Disbursement report not yet
 * uploaded" prompt. Replaces two near-identical inline banners (Overview and
 * Workbench) that differed only in copy and the CTA target.
 */
export default function DisbursementUploadCta({
  description,
  ctaLabel,
  onCta,
  title = "Disbursement report not yet uploaded",
}: DisbursementUploadCtaProps) {
  return (
    <div className="bg-primary/5 border border-primary/20 rounded-lg px-4 py-3 flex items-center gap-3 justify-between flex-wrap">
      <div className="flex items-center gap-3 min-w-0">
        <span
          className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center"
          aria-hidden="true"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
          </svg>
        </span>
        <div className="min-w-0">
          <div className="text-body font-medium text-text-primary">{title}</div>
          <div className="text-caption text-text-secondary">{description}</div>
        </div>
      </div>
      <button
        type="button"
        onClick={onCta}
        className="flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2 bg-primary text-white text-caption font-medium rounded-md hover:bg-primary/90 transition-colors"
      >
        {ctaLabel}
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}
