import { useState } from "react";
import { AISuggestion } from "../types";
import { getClaimsByIds } from "../services/mockDataService";
import ConfidenceChip from "./ConfidenceChip";
import AiReasoningPopover from "./AiReasoningPopover";
import AiAttributionStamp from "./AiAttributionStamp";

export interface AcceptedData {
  reviewedBy: string;
  reviewedAt: string;
  enteredImpact: number;
}

interface SuggestionCardProps {
  suggestion: AISuggestion;
  onAccept: (enteredImpact: number) => void;
  onDismiss: () => void;
  isAccepted: boolean;
  acceptedData?: AcceptedData;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function SuggestionCard({
  suggestion,
  onAccept,
  onDismiss,
  isAccepted,
  acceptedData,
}: SuggestionCardProps) {
  const usesEvidencePattern = suggestion.confidence !== undefined;
  const [inputValue, setInputValue] = useState<string>("");

  const numericInput = inputValue.replace(/[^0-9]/g, "");
  const parsedImpact = numericInput ? parseInt(numericInput, 10) : 0;
  const canAccept = !usesEvidencePattern || parsedImpact > 0;

  const handleAccept = () => {
    if (usesEvidencePattern) {
      if (!canAccept) return;
      onAccept(parsedImpact);
    } else {
      onAccept(0); // legacy: Workbench falls back to suggestion.impactDelta
    }
  };

  const manualCitation =
    suggestion.manualRefs && suggestion.manualRefs.length > 0
      ? `${suggestion.manualRefs[0].manualType} ${suggestion.manualRefs[0].jurisdiction} ${suggestion.manualRefs[0].section}`
      : undefined;

  const getCategoryColor = () => {
    switch (suggestion.category) {
      case "MISCLASSIFICATION":
        return "bg-purple-100 text-purple-800";
      case "MISSING_EXPOSURE":
        return "bg-orange-100 text-orange-800";
      case "ENDORSEMENT":
        return "bg-blue-100 text-blue-800";
      case "STATE_ALLOCATION":
        return "bg-green-100 text-green-800";
      case "CLAIMS_MISMATCH":
        return "bg-red-100 text-red-800";
      case "WRAP_UP_EXCLUSION":
        return "bg-teal-100 text-teal-800";
      case "PAYROLL_DISCREPANCY":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div
      className={`bg-white rounded-lg shadow-sm border p-3 transition-all ${
        isAccepted ? "border-accent-success/40 bg-accent-success/5" : "border-gray-200"
      }`}
    >
      <div className="flex items-start gap-2 mb-2">
        <svg
          className="w-4 h-4 text-accent-warning flex-shrink-0 mt-0.5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h4 className="text-body font-semibold text-text-primary leading-tight">{suggestion.title}</h4>
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-caption font-medium ${getCategoryColor()} flex-shrink-0`}
            >
              {suggestion.category.replace(/_/g, " ")}
            </span>
          </div>

          {/* Confidence chip + reasoning trigger (new pattern only) */}
          {usesEvidencePattern && (
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <ConfidenceChip
                confidence={suggestion.confidence!}
                label={suggestion.confidenceLabel}
              />
              {suggestion.reasoning && (
                <AiReasoningPopover
                  reasoning={suggestion.reasoning}
                  manualCitation={manualCitation}
                />
              )}
            </div>
          )}

          {/* Legacy: misclassification current/suggested block (only when not using evidence pattern) */}
          {!usesEvidencePattern && suggestion.category === "MISCLASSIFICATION" && (
            <div className="mb-2 space-y-1 text-caption">
              <div>
                <span className="text-text-label">Current: </span>
                <span className="text-text-primary">8810 - Clerical only</span>
              </div>
              <div>
                <span className="text-text-label">Suggested: </span>
                <span className="text-text-primary">5606 - Project managers visiting job sites</span>
              </div>
            </div>
          )}

          <p className="text-caption text-text-muted mb-2 leading-relaxed">{suggestion.description}</p>

          {/* Claim References */}
          {suggestion.claimIdsReferenced && suggestion.claimIdsReferenced.length > 0 && (
            <div className="mb-2">
              <p className="text-caption font-medium text-text-label mb-1">Referenced Claims:</p>
              <div className="flex flex-wrap gap-1">
                {getClaimsByIds(suggestion.claimIdsReferenced).map((claim) => (
                  <span
                    key={claim.id}
                    className="inline-flex items-center px-2 py-0.5 rounded text-caption font-medium bg-red-50 text-red-700 border border-red-200"
                  >
                    {claim.claimNumber}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Manual References - shown for LEGACY pattern only (new pattern uses the popover) */}
          {!usesEvidencePattern && suggestion.manualRefs && suggestion.manualRefs.length > 0 && (
            <div className="mb-2 space-y-1">
              {suggestion.manualRefs.map((ref, index) => (
                <div
                  key={index}
                  className="bg-gray-50 rounded px-2 py-1 border border-gray-200"
                >
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-caption font-medium bg-gray-200 text-gray-700">
                      {ref.manualType}
                    </span>
                    <span className="text-caption font-medium text-text-primary">
                      {ref.jurisdiction}
                    </span>
                    <span className="text-caption text-text-muted">
                      {ref.section}
                    </span>
                  </div>
                  <p className="text-caption text-text-muted mt-0.5">{ref.description}</p>
                </div>
              ))}
            </div>
          )}

          {/* Premium impact input (new pattern, unaccepted) */}
          {usesEvidencePattern && !isAccepted && (
            <div className="mb-2 pt-2 border-t border-gray-100">
              <label htmlFor={`impact-${suggestion.id}`} className="block text-caption font-medium text-text-label mb-1">
                Premium impact (auditor enters)
              </label>
              <div className="relative">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-muted text-body">$</span>
                <input
                  id={`impact-${suggestion.id}`}
                  type="text"
                  inputMode="numeric"
                  value={inputValue ? Number(numericInput).toLocaleString("en-US") : ""}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Enter premium impact"
                  aria-label="Enter premium impact in dollars"
                  className="w-full pl-6 pr-2 py-1.5 text-body border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                />
              </div>
            </div>
          )}

          {/* Locked premium impact (new pattern, accepted) */}
          {usesEvidencePattern && isAccepted && acceptedData && (
            <div className="mb-2 pt-2 border-t border-gray-100">
              <div className="flex items-center justify-between">
                <span className="text-caption font-medium text-text-label">Premium impact</span>
                <span className="text-body font-semibold text-text-primary">{formatCurrency(acceptedData.enteredImpact)}</span>
              </div>
            </div>
          )}

          {/* Action row */}
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100">
            {/* Legacy estimate string (only when not using evidence pattern) */}
            {!usesEvidencePattern && (
              <span className={`text-caption font-medium ${suggestion.impactDelta > 0 ? "text-accent-warning" : "text-text-muted"}`}>
                {suggestion.impactEstimate}
              </span>
            )}

            {/* Spacer when using evidence pattern + accepted (no left content) */}
            {usesEvidencePattern && isAccepted && <span />}

            {/* Spacer when using evidence pattern + unaccepted (input above provides content) */}
            {usesEvidencePattern && !isAccepted && <span />}

            <div className="flex gap-1.5 items-center">
              {!isAccepted ? (
                <>
                  <button
                    onClick={handleAccept}
                    disabled={!canAccept}
                    className={`px-2.5 py-1 text-caption font-medium rounded transition-colors flex items-center gap-1 ${
                      canAccept
                        ? "text-white bg-primary hover:bg-primary-hover"
                        : "text-gray-400 bg-gray-200 cursor-not-allowed"
                    }`}
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Accept
                  </button>
                  <button
                    onClick={onDismiss}
                    className="px-2.5 py-1 text-caption font-medium text-text-primary bg-white border border-gray-200 rounded hover:bg-gray-50 transition-colors flex items-center gap-1"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Dismiss
                  </button>
                </>
              ) : acceptedData ? (
                <AiAttributionStamp reviewedBy={acceptedData.reviewedBy} reviewedAt={acceptedData.reviewedAt} />
              ) : (
                <span className="px-2.5 py-1 text-caption font-medium text-primary bg-primary/10 rounded">
                  Accepted
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
