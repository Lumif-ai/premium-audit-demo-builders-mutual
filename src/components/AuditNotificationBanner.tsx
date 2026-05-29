interface AuditNotificationBannerProps {
  sent: boolean;
  sentAt?: string;        // ISO timestamp when sent — only meaningful if sent
  channels?: string[];    // e.g. ["Email", "Certified letter"] — only when sent
  onReview: () => void;
}

const formatSentTime = (iso: string): string => {
  try {
    return new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
};

// Pass D — Workbench banner shown on NOT_STARTED audits.
// Idle: AI has drafted the kickoff letter; auditor reviews + sends.
// Sent: confirmation chip; audit officially underway.
export default function AuditNotificationBanner({
  sent,
  sentAt,
  channels = [],
  onReview,
}: AuditNotificationBannerProps) {
  if (sent) {
    return (
      <div className="bg-accent-success/5 border border-accent-success/20 rounded-lg px-4 py-2.5 flex items-center gap-3 animate-[fadeIn_300ms_ease-out]">
        <span className="flex-shrink-0 w-7 h-7 rounded-full bg-accent-success/10 text-accent-success flex items-center justify-center" aria-hidden="true">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </span>
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="text-caption font-semibold text-accent-success uppercase tracking-wider">
            Notification sent
          </span>
          {sentAt && (
            <span className="text-caption text-text-secondary">{formatSentTime(sentAt)}</span>
          )}
          {channels.length > 0 && (
            <>
              <span className="text-text-label" aria-hidden="true">·</span>
              <span className="text-caption text-text-secondary">
                via {channels.join(" + ")}
              </span>
            </>
          )}
          <span className="text-text-label" aria-hidden="true">·</span>
          <span className="text-caption text-text-secondary">awaiting records from insured</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-primary/5 border border-primary/20 rounded-lg px-4 py-3 flex items-center gap-3 justify-between flex-wrap">
      <div className="flex items-center gap-3 min-w-0">
        <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center" aria-hidden="true">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </span>
        <div className="min-w-0">
          <div className="text-body font-medium text-text-primary">
            AI drafted the audit notification
          </div>
          <div className="text-caption text-text-secondary">
            Audit notification letter ready. Review and send to start the audit.
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={onReview}
        className="flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2 bg-primary text-white text-caption font-medium rounded-md hover:bg-primary/90 transition-colors"
      >
        Review and send
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}
