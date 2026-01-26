import { useParams, useNavigate } from "react-router-dom";
import QuoteInsightCard from "../components/QuoteInsightCard";
import {
  getAuditById,
  getPolicyById,
  getAISuggestionsByAuditId,
} from "../services/mockDataService";

export default function CallSummary() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const audit = id ? getAuditById(id) : undefined;
  const policy = audit ? getPolicyById(audit.policyId) : undefined;
  const suggestions = audit ? getAISuggestionsByAuditId(audit.id) : [];

  if (!audit || !policy) {
    return (
      <div className="text-center py-12">
        <p className="text-body text-text-muted">Audit not found</p>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-h1 text-text-primary font-semibold">Call Summary</h1>
        <p className="mt-1 text-body text-text-muted">
          Virtual audit call with {policy.name}
        </p>
      </div>

      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-h2 text-text-primary font-semibold">{policy.name}</h2>
            <p className="text-body text-text-muted mt-1">
              {formatDate(audit.triggeredAt)}
            </p>
          </div>
          <button
            onClick={() => navigate(`/audit/${audit.id}/workbench`)}
            className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-hover font-medium text-body transition-colors"
          >
            Open in Workbench
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Key Highlights and Transcript */}
        <div className="space-y-6">
          {/* Key Highlights */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-h2 text-text-primary font-semibold mb-4">Key Highlights</h3>
            <ul className="space-y-2 text-body text-text-primary">
              <li className="flex items-start">
                <span className="text-primary mr-2">•</span>
                <span>
                  Project managers confirmed to make regular site visits to construction locations
                </span>
              </li>
              <li className="flex items-start">
                <span className="text-primary mr-2">•</span>
                <span>
                  Approximately $150k in roofing subcontractor payments identified
                </span>
              </li>
              <li className="flex items-start">
                <span className="text-primary mr-2">•</span>
                <span>
                  Company expanded into roofing services in Q3 2025
                </span>
              </li>
              <li className="flex items-start">
                <span className="text-primary mr-2">•</span>
                <span>
                  Some subcontractors may not have current certificates of insurance
                </span>
              </li>
            </ul>
          </div>

          {/* Transcript */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-h2 text-text-primary font-semibold mb-4">Call Transcript</h3>
            <div className="space-y-4 text-body text-text-primary">
              <div>
                <p className="font-medium text-text-primary mb-1">Auditor:</p>
                <p>
                  Can you tell me about the day-to-day activities of your project managers?
                </p>
              </div>
              <div>
                <p className="font-medium text-text-primary mb-1">Insured:</p>
                <p>
                  They spend about 60% of their time on construction sites, overseeing projects and
                  coordinating with subcontractors. The rest is office work.
                </p>
              </div>
              <div>
                <p className="font-medium text-text-primary mb-1">Auditor:</p>
                <p>
                  I see. And regarding your subcontractors, particularly in roofing—do you have
                  certificates of insurance for all of them?
                </p>
              </div>
              <div>
                <p className="font-medium text-text-primary mb-1">Insured:</p>
                <p>
                  We request them, but some of the smaller roofing contractors haven't provided
                  updated COIs. We're working on collecting those.
                </p>
              </div>
              <div>
                <p className="font-medium text-text-primary mb-1">Auditor:</p>
                <p>
                  Thank you. Based on what you've shared, we may need to reclassify some employees
                  and review your subcontractor exposure. I'll follow up with specific
                  recommendations.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Insights from Call */}
        <div className="space-y-4">
          <h3 className="text-h2 text-text-primary font-semibold">Insights from Call</h3>
          {suggestions.slice(0, 3).map((suggestion) => (
            <QuoteInsightCard key={suggestion.id} title={suggestion.title}>
              <p className="text-body text-text-muted mb-2">{suggestion.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-body font-medium text-text-primary">
                  {suggestion.impactEstimate}
                </span>
                <span className="px-2 py-1 bg-gray-100 text-text-primary rounded text-caption font-medium">
                  {suggestion.category.replace("_", " ")}
                </span>
              </div>
            </QuoteInsightCard>
          ))}
        </div>
      </div>
    </div>
  );
}
