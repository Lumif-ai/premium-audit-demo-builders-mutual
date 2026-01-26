import { AISuggestion } from "../types";
import { getClaimsByIds } from "../services/mockDataService";

interface SuggestionCardProps {
  suggestion: AISuggestion;
  onAccept: () => void;
  onDismiss: () => void;
  isAccepted: boolean;
}

export default function SuggestionCard({
  suggestion,
  onAccept,
  onDismiss,
  isAccepted,
}: SuggestionCardProps) {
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
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div
      className={`bg-white rounded-lg shadow-sm border p-3 ${
        isAccepted ? "border-primary bg-primary/5" : "border-gray-200"
      }`}
    >
      <div className="flex items-start gap-2 mb-2">
        <svg
          className="w-4 h-4 text-accent-warning flex-shrink-0 mt-0.5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h4 className="text-body font-semibold text-text-primary leading-tight">{suggestion.title}</h4>
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-caption font-medium ${getCategoryColor()} flex-shrink-0`}>
              {suggestion.category.replace("_", " ")}
            </span>
          </div>
          
          {/* Show current/suggested for misclassification */}
          {suggestion.category === "MISCLASSIFICATION" && (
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
          
          {/* Manual References - Compact */}
          {suggestion.manualRefs && suggestion.manualRefs.length > 0 && (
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
          
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100">
            <span className={`text-caption font-medium ${suggestion.impactDelta > 0 ? "text-accent-warning" : "text-text-muted"}`}>
              {suggestion.impactEstimate}
            </span>
            <div className="flex gap-1.5">
              {!isAccepted ? (
                <>
                  <button
                    onClick={onAccept}
                    className="px-2.5 py-1 text-caption font-medium text-white bg-primary rounded hover:bg-primary-hover transition-colors flex items-center gap-1"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Accept
                  </button>
                  <button
                    onClick={onDismiss}
                    className="px-2.5 py-1 text-caption font-medium text-text-primary bg-white border border-gray-200 rounded hover:bg-gray-50 transition-colors flex items-center gap-1"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Dismiss
                  </button>
                </>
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
