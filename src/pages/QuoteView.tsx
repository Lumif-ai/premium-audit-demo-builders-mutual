import { useState } from "react";
import { useParams } from "react-router-dom";
import Badge from "../components/Badge";
import QuoteInsightCard from "../components/QuoteInsightCard";
import { getQuoteById } from "../services/mockDataService";

export default function QuoteView() {
  const { id } = useParams<{ id: string }>();
  const quote = id ? getQuoteById(id) : undefined;
  const [showReasoning, setShowReasoning] = useState(false);

  if (!quote) {
    return (
      <div className="text-center py-12">
        <p className="text-body text-text-muted">Quote not found</p>
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-h1 text-text-primary font-semibold">Underwriting Quote</h1>
        <p className="mt-1 text-body text-text-muted">Quote details and audit intelligence</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Quote Details */}
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-h2 text-text-primary font-semibold mb-4">Quote Details</h2>
            <dl className="space-y-3">
              <div>
                <dt className="text-body font-medium text-text-label">Prospect Name</dt>
                <dd className="mt-1 text-body text-text-primary">{quote.prospectName}</dd>
              </div>
              <div>
                <dt className="text-body font-medium text-text-label">State</dt>
                <dd className="mt-1 text-body text-text-primary">{quote.state}</dd>
              </div>
              <div>
                <dt className="text-body font-medium text-text-label">Industry</dt>
                <dd className="mt-1 text-body text-text-primary">{quote.industry}</dd>
              </div>
              <div>
                <dt className="text-body font-medium text-text-label">Estimated Payroll</dt>
                <dd className="mt-1 text-body text-text-primary">{formatCurrency(quote.estimatedPayroll)}</dd>
              </div>
              <div>
                <dt className="text-body font-medium text-text-label">Manual Class Codes</dt>
                <dd className="mt-1 text-body text-text-primary">{quote.manualClassCodes.join(", ")}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Right: Audit Intelligence */}
        <div className="space-y-6">
          <QuoteInsightCard title="Audit Intelligence">
            <div className="space-y-4">
              {/* Suggested Class Codes */}
              <div>
                <h4 className="text-h3 font-semibold text-text-primary mb-3">
                  Suggested Class Codes
                </h4>
                <div className="space-y-3">
                  {quote.suggestedClassCodes.map((suggestion, index) => (
                    <div key={index} className="space-y-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-body font-medium text-text-primary">
                          {suggestion.code}
                        </span>
                        <span className="text-caption text-text-muted">
                          {(suggestion.confidence * 100).toFixed(0)}% confidence
                        </span>
                      </div>
                      <p className="text-caption text-text-muted">{suggestion.description}</p>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full"
                          style={{ width: `${suggestion.confidence * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Predicted Audit Change */}
              <div className="pt-4 border-t border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-h3 font-semibold text-text-primary">
                    Predicted Audit Change
                  </h4>
                  <Badge variant={quote.volatility}>{quote.volatility}</Badge>
                </div>
                <p className="text-h2 font-semibold text-primary">
                  +{quote.predictedAuditChangePercentRange[0]}–{quote.predictedAuditChangePercentRange[1]}%
                </p>
              </div>

              {/* Show Reasoning Toggle */}
              <div className="pt-4 border-t border-gray-200">
                <button
                  onClick={() => setShowReasoning(!showReasoning)}
                  className="flex items-center justify-between w-full text-body font-medium text-text-primary hover:text-primary transition-colors"
                >
                  <span>Show Reasoning</span>
                  <svg
                    className={`w-5 h-5 transition-transform ${
                      showReasoning ? "transform rotate-180" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>
                {showReasoning && (
                  <ul className="mt-3 space-y-2 text-body text-text-muted">
                    {quote.reasoning.map((reason, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-primary mr-2">•</span>
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </QuoteInsightCard>
        </div>
      </div>
    </div>
  );
}
