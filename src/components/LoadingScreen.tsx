import React from "react";

interface LoadingScreenProps {
  title?: string;
  subtitle?: string;
  progress?: number; // 0-100
  steps?: Array<{ label: string; completed: boolean; current?: boolean }>;
}

export default function LoadingScreen({
  title = "Loading...",
  subtitle,
  progress,
  steps,
}: LoadingScreenProps) {
  return (
    <div className="fixed inset-0 bg-background-canvas flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl border border-gray-200 p-8 max-w-md w-full mx-4">
        <div className="text-center">
          {/* Spinner */}
          <div className="flex justify-center mb-6">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
          </div>

          {/* Title */}
          <h2 className="text-h2 text-text-primary font-semibold mb-2">{title}</h2>
          {subtitle && (
            <p className="text-body text-text-muted mb-6">{subtitle}</p>
          )}

          {/* Progress Bar */}
          {progress !== undefined && (
            <div className="mb-6">
              <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-primary h-full rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              <p className="text-caption text-text-muted mt-2">{progress}% complete</p>
            </div>
          )}

          {/* Steps */}
          {steps && steps.length > 0 && (
            <div className="space-y-3 text-left">
              {steps.map((step, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="flex-shrink-0">
                    {step.completed ? (
                      <div className="w-6 h-6 rounded-full bg-accent-success flex items-center justify-center">
                        <svg
                          className="w-4 h-4 text-white"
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
                      </div>
                    ) : step.current ? (
                      <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-white animate-pulse"></div>
                      </div>
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-gray-200 border-2 border-gray-300"></div>
                    )}
                  </div>
                  <span
                    className={`text-body ${
                      step.completed
                        ? "text-text-primary font-medium"
                        : step.current
                        ? "text-primary font-medium"
                        : "text-text-muted"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
