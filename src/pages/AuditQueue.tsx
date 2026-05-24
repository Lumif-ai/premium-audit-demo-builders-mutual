import { useNavigate } from "react-router-dom";
import Badge from "../components/Badge";
import { getAllAuditsWithPolicies, getUpcomingAuditPolicies, calculateAuditDueDate, createAudit, getPolicyById } from "../services/mockDataService";
import { sendAuditInitiationEmail } from "../services/emailService";

export default function AuditQueue() {
  const navigate = useNavigate();
  const auditsWithPolicies = getAllAuditsWithPolicies();
  const upcomingPolicies = getUpcomingAuditPolicies();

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

  const isUnderReviewOrCompleted = (audit: { status: string; steps?: Array<{ label: string; status: string }> }) => {
    const isCompleted = audit.status === "COMPLETED";
    const hasReviewStep =
      audit.steps?.some(
        (s) => s.label === "Audit under review" && (s.status === "PENDING" || s.status === "DONE")
      ) ?? false;
    return isCompleted || hasReviewStep;
  };

  const handleRowClick = (auditId: string) => {
    navigate(`/audit/${auditId}`);
  };

  const handleStartAudit = async (policyId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      // Get policy details
      const policy = getPolicyById(policyId);
      if (!policy) {
        alert(`Policy not found.`);
        return;
      }

      // Create a new audit with initial timeline
      const newAudit = createAudit(policyId, "VIRTUAL");
      
      // Send email notification (non-blocking - errors are handled gracefully)
      sendAuditInitiationEmail(policy, newAudit).catch((error) => {
        // Error is already logged in emailService, but we can log here too if needed
        console.error("Email notification failed, but audit was created successfully:", error);
      });

      // Navigate to the audit overview page
      navigate(`/audit/${newAudit.id}`);
    } catch (error) {
      console.error("Failed to create audit:", error);
      alert(`Failed to start audit: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  };

  const getDaysUntilAudit = (dueDate: string) => {
    const now = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-h1 text-text-primary font-semibold">Audit Queue</h1>
        <p className="mt-1 text-body text-text-muted">Manage upcoming and ongoing audits</p>
      </div>

      {/* Upcoming Audits Section */}
      {upcomingPolicies.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-h2 text-text-primary font-semibold">Upcoming Audits</h2>
              <p className="mt-1 text-body text-text-muted">
                Policies due for audit within the next 60 days
              </p>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="divide-y divide-gray-200">
              {upcomingPolicies.map((policy) => {
                const dueDate = calculateAuditDueDate(policy);
                const daysUntil = getDaysUntilAudit(dueDate);
                const isUrgent = daysUntil <= 14;
                
                return (
                  <div
                    key={policy.id}
                    className="p-6 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-body font-semibold text-text-primary">
                            {policy.name}
                          </h3>
                          <Badge variant={isUrgent ? "HIGH" : "MEDIUM"}>
                            {isUrgent ? "Urgent" : "Upcoming"}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-caption">
                          <div>
                            <span className="text-text-label">Policy Number: </span>
                            <span className="text-text-primary">{policy.policyNumber}</span>
                          </div>
                          <div>
                            <span className="text-text-label">Premium: </span>
                            <span className="text-text-primary">{formatCurrency(policy.writtenPremium)}</span>
                          </div>
                          <div>
                            <span className="text-text-label">Recommended Due Date: </span>
                            <span className={`text-text-primary font-medium ${isUrgent ? "text-accent-warning" : ""}`}>
                              {formatDate(dueDate)}
                            </span>
                          </div>
                          <div>
                            <span className="text-text-label">Days Until Due: </span>
                            <span className={`text-text-primary font-medium ${isUrgent ? "text-accent-warning" : ""}`}>
                              {daysUntil} {daysUntil === 1 ? "day" : "days"}
                            </span>
                          </div>
                        </div>
                        <div className="mt-2 flex items-center gap-2 text-caption">
                          <span className="text-text-label">State: </span>
                          <span className="text-text-muted">{policy.primaryState}</span>
                          {policy.additionalStates && policy.additionalStates.length > 0 && (
                            <>
                              <span className="text-text-muted">•</span>
                              <span className="text-text-muted">
                                +{policy.additionalStates.length} additional
                              </span>
                            </>
                          )}
                          <span className="text-text-muted">•</span>
                          <span className="text-text-label">Industry: </span>
                          <span className="text-text-muted">{policy.industry}</span>
                        </div>
                      </div>
                      <div className="ml-6 flex-shrink-0">
                        <button
                          onClick={(e) => handleStartAudit(policy.id, e)}
                          className={`px-4 py-2 rounded-md font-medium text-body transition-colors flex items-center gap-2 shadow-sm ${
                            isUrgent
                              ? "bg-accent-warning text-white hover:bg-accent-warning/90"
                              : "bg-primary text-white hover:bg-primary-hover"
                          }`}
                          title={isUrgent ? "Urgent: Start audit immediately" : "Start audit for this policy"}
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 4v16m8-8H4"
                            />
                          </svg>
                          {isUrgent ? "Start Now" : "Start Audit"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Ongoing Audits Table */}
      <div>
        <h2 className="text-h2 text-text-primary font-semibold mb-4">Ongoing Audits</h2>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                  Policy Name
                </th>
                <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                  State
                </th>
                <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                  Written Premium
                </th>
                <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                  Audit Type
                </th>
                <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                  Due Date
                </th>
                <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                  Misclassified Workers
                </th>
                <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                  Premium Increase Identified
                </th>
                <th className="px-6 py-3 text-left text-caption font-medium text-text-muted uppercase tracking-wider">
                  Subcontractor COIs Missing
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {auditsWithPolicies.map(({ audit, policy }) => (
                <tr
                  key={audit.id}
                  onClick={() => handleRowClick(audit.id)}
                  className="hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <td className="px-6 py-4 whitespace-nowrap text-body font-medium text-text-primary">
                    {policy.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-body text-text-muted">
                    {policy.primaryState}
                    {policy.additionalStates && policy.additionalStates.length > 0 && (
                      <span className="text-caption text-text-label ml-1">
                        (+{policy.additionalStates.length})
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-body text-text-muted">
                    {formatCurrency(policy.writtenPremium)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-body text-text-muted">
                    {audit.type.replace("_", " ")}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge variant={audit.status}>{audit.status.replace("_", " ")}</Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-body text-text-muted">
                    {formatDate(audit.dueDate)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-body text-text-muted">
                    {isUnderReviewOrCompleted(audit) && audit.misclassifiedWorkers !== undefined
                      ? audit.misclassifiedWorkers
                      : "—"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-body text-text-muted">
                    {isUnderReviewOrCompleted(audit) && audit.premiumIncreaseIdentified !== undefined
                      ? formatCurrency(audit.premiumIncreaseIdentified)
                      : "—"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-body text-text-muted">
                    {isUnderReviewOrCompleted(audit) && audit.subcontractorCoisMissing !== undefined
                      ? audit.subcontractorCoisMissing
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
