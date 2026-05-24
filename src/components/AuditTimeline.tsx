import { AuditStep } from "../types";

interface AuditTimelineProps {
  steps: AuditStep[];
}

export default function AuditTimeline({ steps }: AuditTimelineProps) {
  return (
    <div className="relative">
      {steps.map((step, index) => (
        <div key={step.id} className="relative flex items-start pb-8">
          {index < steps.length - 1 && (
            <div className="absolute left-4 top-8 bottom-0 w-0.5 bg-gray-200" />
          )}
          <div className="relative flex items-center">
            <div
              className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${
                step.status === "DONE"
                  ? "bg-primary border-primary"
                  : step.status === "CURRENT"
                    ? "bg-primary/20 border-primary animate-pulse"
                    : "bg-white border-gray-300"
              }`}
            >
              {step.status === "DONE" && (
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              )}
              {step.status === "CURRENT" && (
                <svg
                  className="w-4 h-4 text-primary animate-spin"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              )}
            </div>
            <div className="ml-4 flex-1">
              <p
                className={`text-body font-medium ${
                  step.status === "DONE" 
                    ? "text-text-primary" 
                    : step.status === "CURRENT"
                      ? "text-primary"
                      : "text-text-label"
                }`}
              >
                {step.label}
                {step.status === "CURRENT" && (
                  <span className="ml-2 text-caption text-text-muted">(In progress...)</span>
                )}
              </p>
              {step.timestamp && step.status === "DONE" && (
                <p className="text-caption text-text-muted mt-1">
                  {new Date(step.timestamp).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
