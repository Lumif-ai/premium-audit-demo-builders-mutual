import { useParams, useNavigate } from "react-router-dom";
import AuditTimeline from "../components/AuditTimeline";
import Badge from "../components/Badge";
import AiAgentWorklogCard from "../components/AiAgentWorklogCard";
import AiExecutiveReportCard from "../components/AiExecutiveReportCard";
import {
  getAuditById,
  getPolicyById,
  getDocumentsByAuditId,
  getAISuggestionsByAuditId,
} from "../services/mockDataService";

export default function AuditOverview() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const audit = id ? getAuditById(id) : undefined;
  const policy = audit ? getPolicyById(audit.policyId) : undefined;
  const documents = audit ? getDocumentsByAuditId(audit.id) : [];
  const suggestions = audit ? getAISuggestionsByAuditId(audit.id) : [];

  if (!audit || !policy) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Audit not found</p>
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
    return new Date(dateString).toLocaleDateString();
  };

  const premiumIdentified = audit.premiumIncreaseIdentified ?? 0;
  const aiFindingsCount = suggestions.length;
  const claimsReferencedCount = new Set(
    suggestions.flatMap((s) => s.claimIdsReferenced ?? [])
  ).size;
  const docsParsedCount = documents.filter((d) => d.status === "PARSED").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-h1 text-text-primary font-semibold">Policy Audit Overview</h1>
        <p className="mt-1 text-body text-text-muted">
          AI-native executive audit summary, findings, and evidence
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p className="text-caption text-text-muted">Additional Premium Identified</p>
          <p className="text-h2 font-bold text-accent-warning mt-1">
            +{formatCurrency(premiumIdentified)}
          </p>
          <p className="text-caption text-text-muted mt-1">Audit-level identified premium</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p className="text-caption text-text-muted">AI Findings</p>
          <p className="text-h2 font-bold text-text-primary mt-1">{aiFindingsCount}</p>
          <p className="text-caption text-text-muted mt-1">Evidence-backed adjustments</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p className="text-caption text-text-muted">Claims Referenced</p>
          <p className="text-h2 font-bold text-text-primary mt-1">{claimsReferencedCount}</p>
          <p className="text-caption text-text-muted mt-1">Signals vs. classification</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p className="text-caption text-text-muted">Misclassified Workers</p>
          <p className="text-h2 font-bold text-text-primary mt-1">
            {audit.misclassifiedWorkers ?? 0}
          </p>
          <p className="text-caption text-text-muted mt-1">From payroll + transcript</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p className="text-caption text-text-muted">Docs Parsed</p>
          <p className="text-h2 font-bold text-text-primary mt-1">{docsParsedCount}</p>
          <p className="text-caption text-text-muted mt-1">
            Payroll, tax, subcontractors, COIs
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Policy Summary Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-h2 text-text-primary font-semibold mb-4">Policy Summary</h2>
          <dl className="space-y-3">
            <div>
              <dt className="text-body font-medium text-text-label">Policy Name</dt>
              <dd className="mt-1 text-body text-text-primary">{policy.name}</dd>
            </div>
            <div>
              <dt className="text-body font-medium text-text-label">Policy Number</dt>
              <dd className="mt-1 text-body text-text-primary">{policy.policyNumber}</dd>
            </div>
            <div>
              <dt className="text-body font-medium text-text-label">Written Premium</dt>
              <dd className="mt-1 text-body text-text-primary">{formatCurrency(policy.writtenPremium)}</dd>
            </div>
            <div>
              <dt className="text-body font-medium text-text-label">Class Codes</dt>
              <dd className="mt-1 text-body text-text-primary">{policy.classCodes.join(", ")}</dd>
            </div>
            <div>
              <dt className="text-body font-medium text-text-label">Broker</dt>
              <dd className="mt-1 text-body text-text-primary">{policy.broker}</dd>
            </div>
            <div>
              <dt className="text-body font-medium text-text-label">Industry</dt>
              <dd className="mt-1 text-body text-text-primary">{policy.industry}</dd>
            </div>
            <div>
              <dt className="text-body font-medium text-text-label">Primary State</dt>
              <dd className="mt-1 text-body text-text-primary">{policy.primaryState}</dd>
            </div>
            {policy.additionalStates && policy.additionalStates.length > 0 && (
              <div>
                <dt className="text-body font-medium text-text-label">Additional States</dt>
                <dd className="mt-1 text-body text-text-primary">
                  {policy.additionalStates.join(", ")}
                </dd>
              </div>
            )}
          </dl>
        </div>

        {/* Audit Info Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-h2 text-text-primary font-semibold mb-4">Audit Information</h2>
          <dl className="space-y-3">
            <div>
              <dt className="text-body font-medium text-text-label">Audit Type</dt>
              <dd className="mt-1 text-body text-text-primary">{audit.type.replace("_", " ")}</dd>
            </div>
            <div>
              <dt className="text-body font-medium text-text-label">Status</dt>
              <dd className="mt-1">
                <Badge>{audit.status.replace("_", " ")}</Badge>
              </dd>
            </div>
            <div>
              <dt className="text-body font-medium text-text-label">Assigned Auditor</dt>
              <dd className="mt-1 text-body text-text-primary">{audit.assignedAuditor}</dd>
            </div>
            <div>
              <dt className="text-body font-medium text-text-label">Predicted Change</dt>
              <dd className="mt-1 text-body text-text-primary">+{audit.predictedChangePercent}%</dd>
            </div>
            <div>
              <dt className="text-body font-medium text-text-label">Volatility</dt>
              <dd className="mt-1">
                <Badge variant={audit.volatility}>{audit.volatility}</Badge>
              </dd>
            </div>
            <div>
              <dt className="text-body font-medium text-text-label">Due Date</dt>
              <dd className="mt-1 text-body text-text-primary">{formatDate(audit.dueDate)}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* AI Executive Report + Worklog */}
      {(audit.status === "IN_PROGRESS" || audit.status === "COMPLETED") && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AiExecutiveReportCard policy={policy} audit={audit} suggestions={suggestions} />
          <AiAgentWorklogCard
            audit={audit}
            documents={documents}
            suggestions={suggestions}
            onOpenCallSummary={() => navigate(`/audit/${audit.id}/call`)}
          />
        </div>
      )}

      {/* Multi-State Exposure Segregation */}
      {audit.stateExposures && audit.stateExposures.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-h2 text-text-primary font-semibold mb-4">
            Multi-State Exposure Segregation
          </h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                    State
                  </th>
                  <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                    Class Code
                  </th>
                  <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-3 text-right text-caption font-medium text-text-muted uppercase tracking-wider">
                    Payroll
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {audit.stateExposures.map((exposure, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-body font-medium text-text-primary">
                      {exposure.state}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-body text-text-muted">
                      {exposure.classCode}
                    </td>
                    <td className="px-6 py-4 text-body text-text-muted">
                      {exposure.description}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-body text-text-primary text-right font-medium">
                      {formatCurrency(exposure.payroll)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-gray-50">
                <tr>
                  <td colSpan={3} className="px-6 py-4 text-body font-semibold text-text-primary text-right">
                    Total Payroll:
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-body font-bold text-text-primary text-right">
                    {formatCurrency(
                      audit.stateExposures.reduce((sum, exp) => sum + exp.payroll, 0)
                    )}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* Timeline */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-h2 text-text-primary font-semibold mb-4">Audit Timeline</h2>
        <AuditTimeline steps={audit.steps} />
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <button
          onClick={() => navigate(`/audit/${audit.id}/workbench`)}
          className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-hover font-medium text-body transition-colors"
        >
          Open Audit Workbench
        </button>
        <button
          onClick={() => navigate(`/audit/${audit.id}/call`)}
          className="px-4 py-2 bg-white border border-gray-200 text-text-primary rounded-md hover:bg-gray-50 font-medium text-body transition-colors"
        >
          View Call Summary
        </button>
      </div>
    </div>
  );
}
