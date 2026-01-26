import { useState } from "react";
import { useParams } from "react-router-dom";
import IconTabs from "../components/IconTabs";
import SuggestionCard from "../components/SuggestionCard";
import QuoteInsightCard from "../components/QuoteInsightCard";
import {
  getAuditById,
  getPolicyById,
  getDocumentsByAuditId,
  getAISuggestionsByAuditId,
  getClaimsByPolicyId,
} from "../services/mockDataService";

export default function Workbench() {
  const { id } = useParams<{ id: string }>();
  const audit = id ? getAuditById(id) : undefined;
  const policy = audit ? getPolicyById(audit.policyId) : undefined;
  const documents = audit ? getDocumentsByAuditId(audit.id) : [];
  const suggestions = audit ? getAISuggestionsByAuditId(audit.id) : [];
  const claims = policy ? getClaimsByPolicyId(policy.id) : [];

  const [acceptedSuggestions, setAcceptedSuggestions] = useState<Set<string>>(new Set());
  const [selectedDocument, setSelectedDocument] = useState<string | null>(null);

  if (!audit || !policy) {
    return (
      <div className="text-center py-12">
        <p className="text-body text-text-muted">Audit not found</p>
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "MEDICAL_ONLY":
        return "bg-blue-100 text-blue-800";
      case "LOST_TIME":
        return "bg-orange-100 text-orange-800";
      case "PERM_PARTIAL":
        return "bg-red-100 text-red-800";
      case "PERM_TOTAL":
        return "bg-red-200 text-red-900";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getSourceColor = (source: string) => {
    switch (source) {
      case "FROI":
        return "bg-green-100 text-green-800";
      case "SROI":
        return "bg-purple-100 text-purple-800";
      case "INTERNAL":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleAcceptSuggestion = (suggestionId: string) => {
    setAcceptedSuggestions((prev) => new Set(prev).add(suggestionId));
  };

  const handleDismissSuggestion = (suggestionId: string) => {
    setAcceptedSuggestions((prev) => {
      const next = new Set(prev);
      next.delete(suggestionId);
      return next;
    });
  };

  const originalPremium = policy.writtenPremium;
  const acceptedDeltas = suggestions
    .filter((s) => acceptedSuggestions.has(s.id))
    .reduce((sum, s) => sum + s.impactDelta, 0);
  const proposedPremium = originalPremium + acceptedDeltas;

  const getDocumentStatusColor = (status: string) => {
    switch (status) {
      case "PARSED":
        return "bg-accent-success/10 text-accent-success";
      case "RECEIVED":
        return "bg-primary/10 text-primary";
      case "MISSING":
        return "bg-accent-warning/10 text-accent-warning";
      default:
        return "bg-gray-100 text-text-muted";
    }
  };

  const tabs = [
    {
      id: "call-summary",
      label: "Call Summary",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      ),
      content: (
        <div className="space-y-6">
          {/* Header */}
          <div className="bg-gray-50 rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-h3 text-text-primary font-semibold">{policy.name}</h3>
                <p className="text-body text-text-muted mt-1">
                  Virtual audit call - {formatDateTime(audit.triggeredAt)}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Key Highlights and Transcript */}
            <div className="space-y-6">
              {/* Key Highlights */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <h3 className="text-h3 text-text-primary font-semibold mb-4">Key Highlights</h3>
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
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <h3 className="text-h3 text-text-primary font-semibold mb-4">Call Transcript</h3>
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
              <h3 className="text-h3 text-text-primary font-semibold">Insights from Call</h3>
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
      ),
    },
    {
      id: "documents",
      label: "Documents",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      content: (
        <div className="space-y-2">
          {documents.map((doc) => (
            <div
              key={doc.id}
              onClick={() => setSelectedDocument(doc.id)}
              className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                selectedDocument === doc.id
                  ? "border-primary bg-primary/5"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <svg
                    className="w-5 h-5 text-text-muted flex-shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-body font-medium text-text-primary truncate">{doc.name}</h4>
                    <p className="text-caption text-text-muted">{doc.type}</p>
                  </div>
                </div>
                <span
                  className={`px-2 py-1 rounded-full text-caption font-medium ${getDocumentStatusColor(
                    doc.status
                  )} flex-shrink-0`}
                >
                  {doc.status}
                </span>
              </div>
            </div>
          ))}
          {selectedDocument && (
            <div className="mt-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
              <h4 className="text-body font-semibold text-text-primary mb-2">Document Preview</h4>
              <p className="text-caption text-text-muted">
                This is a static preview of the selected document. In a real application, this would
                display the actual document content.
              </p>
            </div>
          )}
        </div>
      ),
    },
    {
      id: "payroll",
      label: "Payroll",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      content: (
        <div className="space-y-3">
          <div className="p-3 border border-gray-200 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-body font-medium text-text-primary">Gusto Integration</h4>
              <span className="px-2 py-1 rounded-full text-caption font-medium bg-accent-success/10 text-accent-success">
                Connected
              </span>
            </div>
            <div className="space-y-1 text-caption text-text-muted">
              <p>Total Payroll: {formatCurrency(720000)}</p>
              <p>Period: Q1-Q4 2025</p>
              <p>Last synced: Dec 5, 2025</p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "subcontractors",
      label: "Subcontractors",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      content: (
        <div className="space-y-3">
          <div className="p-3 border border-gray-200 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-body font-medium text-text-primary">ABC Roofing LLC</h4>
              <span className="px-2 py-1 rounded-full text-caption font-medium bg-accent-warning/10 text-accent-warning">
                Missing COI
              </span>
            </div>
            <p className="text-caption text-text-muted">$150K in payments with no Certificate of Insurance on file</p>
          </div>
          <div className="p-3 border border-gray-200 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-body font-medium text-text-primary">XYZ Electrical Services</h4>
              <span className="px-2 py-1 rounded-full text-caption font-medium bg-accent-success/10 text-accent-success">
                COI Verified
              </span>
            </div>
            <p className="text-caption text-text-muted">Certificate of Insurance on file, expires 12/31/2025</p>
          </div>
        </div>
      ),
    },
    {
      id: "state-exposures",
      label: "State Exposures",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      content: (
        <div className="space-y-4">
          {audit.stateExposures && audit.stateExposures.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                      State
                    </th>
                    <th className="px-4 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                      Class Code
                    </th>
                    <th className="px-4 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                      Description
                    </th>
                    <th className="px-4 py-3 text-right text-caption font-medium text-text-muted uppercase tracking-wider">
                      Payroll
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {audit.stateExposures.map((exposure, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap text-body font-medium text-text-primary">
                        {exposure.state}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-body text-text-muted">
                        {exposure.classCode}
                      </td>
                      <td className="px-4 py-3 text-body text-text-muted">
                        {exposure.description}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-body text-text-primary text-right font-medium">
                        {formatCurrency(exposure.payroll)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50">
                  <tr>
                    <td colSpan={3} className="px-4 py-3 text-body font-semibold text-text-primary text-right">
                      Total Payroll:
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-body font-bold text-text-primary text-right">
                      {formatCurrency(
                        audit.stateExposures.reduce((sum, exp) => sum + exp.payroll, 0)
                      )}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          ) : (
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-body text-text-muted">
                No multi-state exposure data available for this audit.
              </p>
            </div>
          )}
        </div>
      ),
    },
    {
      id: "claims",
      label: "Claims",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      content: (
        <div className="space-y-3">
          {claims.length > 0 ? (
            claims.map((claim) => (
              <div
                key={claim.id}
                className="p-3 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-body font-semibold text-text-primary">{claim.claimNumber}</h4>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-caption font-medium ${getSeverityColor(claim.severity)}`}>
                        {claim.severity.replace("_", " ")}
                      </span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-caption font-medium ${getSourceColor(claim.source)}`}>
                        {claim.source}
                      </span>
                    </div>
                    <p className="text-caption text-text-muted">{claim.description}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-2 text-caption">
                  <div>
                    <span className="text-text-label">Date of Injury: </span>
                    <span className="text-text-primary">{formatDate(claim.dateOfInjury)}</span>
                  </div>
                  <div>
                    <span className="text-text-label">State: </span>
                    <span className="text-text-primary">{claim.state}</span>
                  </div>
                  <div>
                    <span className="text-text-label">Class Code at Injury: </span>
                    <span className="text-text-primary">{claim.classCodeAtInjury}</span>
                  </div>
                  <div>
                    <span className="text-text-label">Job Title: </span>
                    <span className="text-text-primary">{claim.jobTitle}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-text-label">Nature: </span>
                    <span className="text-text-primary">{claim.natureOfInjury}</span>
                    <span className="text-text-muted mx-1">•</span>
                    <span className="text-text-label">Cause: </span>
                    <span className="text-text-primary">{claim.causeOfInjury}</span>
                    <span className="text-text-muted mx-1">•</span>
                    <span className="text-text-label">Body Part: </span>
                    <span className="text-text-primary">{claim.partOfBody}</span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-body text-text-muted">No claims data available for this policy.</p>
            </div>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-h1 text-text-primary font-semibold">Auditor Workbench</h1>
        <p className="mt-1 text-body text-text-muted">
          {policy.policyNumber} - {policy.name}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 xl:gap-4">
        {/* Left Panel - Thinner */}
        <div className="lg:col-span-2 space-y-3">
          {/* Policy Summary */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3">
            <h3 className="text-body font-semibold text-text-primary mb-2">Policy Snapshot</h3>
            <dl className="space-y-1.5 text-caption">
              <div>
                <dt className="text-text-label">Named Insured</dt>
                <dd className="text-text-primary font-medium text-body truncate">{policy.name}</dd>
              </div>
              <div>
                <dt className="text-text-label">Policy</dt>
                <dd className="text-text-primary font-medium">{policy.policyNumber}</dd>
              </div>
              <div>
                <dt className="text-text-label">Class Codes</dt>
                <dd className="text-text-primary">{policy.classCodes.join(", ")}</dd>
              </div>
              <div>
                <dt className="text-text-label">Written Premium</dt>
                <dd className="text-text-primary font-medium">{formatCurrency(policy.writtenPremium)}</dd>
              </div>
            </dl>
          </div>

          {/* Prior Audit Card */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3">
            <h3 className="text-body font-semibold text-text-primary mb-2">Prior Audit</h3>
            <dl className="space-y-1.5 text-caption">
              <div>
                <dt className="text-text-label">Last Audit Date</dt>
                <dd className="text-text-primary">Jan 15, 2025</dd>
              </div>
              <div>
                <dt className="text-text-label">Additional Premium</dt>
                <dd className="text-accent-warning font-medium">+$5,200</dd>
              </div>
              <div>
                <dt className="text-text-label">Class Code Changes</dt>
                <dd className="text-text-primary">Yes (1)</dd>
              </div>
            </dl>
          </div>

          {/* Claims Summary Card */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3">
            <h3 className="text-body font-semibold text-text-primary mb-2">Claims Summary</h3>
            <dl className="space-y-1.5 text-caption">
              <div>
                <dt className="text-text-label">Total Claims</dt>
                <dd className="text-text-primary font-medium">{claims.length}</dd>
              </div>
              <div>
                <dt className="text-text-label">Lost Time Claims</dt>
                <dd className="text-text-primary font-medium">
                  {claims.filter((c) => c.severity === "LOST_TIME" || c.severity === "PERM_PARTIAL" || c.severity === "PERM_TOTAL").length}
                </dd>
              </div>
              {claims.length > 0 && (
                <div className="pt-2 border-t border-gray-200">
                  <ul className="space-y-1 text-caption text-text-muted">
                    {claims.slice(0, 2).map((claim) => (
                      <li key={claim.id} className="truncate">• {claim.description}</li>
                    ))}
                    {claims.length > 2 && (
                      <li className="text-text-label">+{claims.length - 2} more</li>
                    )}
                  </ul>
                </div>
              )}
            </dl>
          </div>
        </div>

        {/* Center Panel */}
        <div className="lg:col-span-6 xl:col-span-5 space-y-3 xl:space-y-4">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 xl:p-4">
            <IconTabs tabs={tabs} />
          </div>

          {/* Proposed Audit Result */}
          <div className="bg-white rounded-lg shadow-sm border-2 border-primary/20 p-3 xl:p-4">
            <h3 className="text-body xl:text-h3 font-semibold text-text-primary mb-2 xl:mb-3">Proposed Audit Result</h3>
            <dl className="space-y-1.5 xl:space-y-2 text-caption xl:text-body">
              <div className="flex justify-between">
                <dt className="text-text-label">Written Premium</dt>
                <dd className="text-text-primary font-medium">{formatCurrency(originalPremium)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-label">Proposed Additional Premium</dt>
                <dd className={`font-medium ${acceptedDeltas > 0 ? "text-accent-warning" : "text-text-primary"}`}>
                  {acceptedDeltas >= 0 ? "+" : ""}
                  {formatCurrency(acceptedDeltas)}
                </dd>
              </div>
              <div className="pt-2 border-t border-gray-200 flex justify-between">
                <dt className="text-text-primary font-semibold">Final Premium</dt>
                <dd className="text-primary font-bold">{formatCurrency(proposedPremium)}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Right Panel - AI Co-Pilot */}
        <div className="lg:col-span-4 xl:col-span-5">
          <div className="bg-white rounded-lg shadow-sm border-2 border-primary/30 p-3 sticky top-4">
            <div className="flex items-center gap-2 mb-2 xl:mb-3">
              <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0"></div>
              <h3 className="text-body xl:text-h3 font-semibold text-text-primary">AI Co-Pilot</h3>
            </div>
            <div className="space-y-2 xl:space-y-2.5 max-h-[calc(100vh-280px)] overflow-y-auto pr-1">
              {suggestions.map((suggestion) => (
                <SuggestionCard
                  key={suggestion.id}
                  suggestion={suggestion}
                  onAccept={() => handleAcceptSuggestion(suggestion.id)}
                  onDismiss={() => handleDismissSuggestion(suggestion.id)}
                  isAccepted={acceptedSuggestions.has(suggestion.id)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
