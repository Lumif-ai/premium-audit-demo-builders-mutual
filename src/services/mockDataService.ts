import {
  Audit,
  Policy,
  Document,
  AISuggestion,
  Quote,
  SyncStatus,
  Claim,
  AuditType,
  AuditStep,
} from "../types";
import {
  audits,
  policies,
  documents,
  aiSuggestions,
  quotes,
  claims,
  getPasSyncStatus as getPasSyncStatusFromMock,
} from "../mockData";

export function getAuditById(id: string): Audit | undefined {
  return audits.find((audit) => audit.id === id);
}

export function getPolicyById(id: string): Policy | undefined {
  return policies.find((policy) => policy.id === id);
}

export function getDocumentsByAuditId(auditId: string): Document[] {
  return documents.filter((doc) => doc.auditId === auditId);
}

export function getAISuggestionsByAuditId(auditId: string): AISuggestion[] {
  return aiSuggestions.filter((suggestion) => suggestion.auditId === auditId);
}

export function getQuoteById(id: string): Quote | undefined {
  return quotes.find((quote) => quote.id === id);
}

export function getAllAuditsWithPolicies(): Array<{ audit: Audit; policy: Policy }> {
  return audits
    .map((audit) => {
      const policy = getPolicyById(audit.policyId);
      return policy ? { audit, policy } : null;
    })
    .filter((item): item is { audit: Audit; policy: Policy } => item !== null);
}

export function getPasSyncStatus(): SyncStatus {
  return getPasSyncStatusFromMock();
}

export function getClaimsByPolicyId(policyId: string): Claim[] {
  return claims.filter((claim) => claim.policyId === policyId);
}

export function getClaimById(id: string): Claim | undefined {
  return claims.find((claim) => claim.id === id);
}

export function getClaimsByIds(ids: string[]): Claim[] {
  return claims.filter((claim) => ids.includes(claim.id));
}

/**
 * Get policies that are due for audit soon but don't have active audits
 * A policy is considered "upcoming" if:
 * - It doesn't have an active audit (IN_PROGRESS or NOT_STARTED)
 * - It's within 60 days of needing an audit (mid-term or near expiration)
 */
export function getUpcomingAuditPolicies(): Policy[] {
  const now = new Date();
  const sixtyDaysFromNow = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);
  
  // Get all policy IDs that have active audits
  const policiesWithActiveAudits = new Set(
    audits
      .filter((audit) => audit.status === "IN_PROGRESS" || audit.status === "NOT_STARTED")
      .map((audit) => audit.policyId)
  );

  return policies.filter((policy) => {
    // Skip if policy already has an active audit
    if (policiesWithActiveAudits.has(policy.id)) {
      return false;
    }

    // Calculate mid-term date (halfway through policy period)
    const effectiveFrom = new Date(policy.effectiveFrom);
    const effectiveTo = new Date(policy.effectiveTo);
    const policyDuration = effectiveTo.getTime() - effectiveFrom.getTime();
    const midTermDate = new Date(effectiveFrom.getTime() + policyDuration / 2);
    
    // Calculate 30 days before expiration
    const thirtyDaysBeforeExpiration = new Date(effectiveTo.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Policy is upcoming if mid-term or 30 days before expiration is within the next 60 days
    const isMidTermUpcoming = midTermDate >= now && midTermDate <= sixtyDaysFromNow;
    const isExpirationUpcoming = thirtyDaysBeforeExpiration >= now && thirtyDaysBeforeExpiration <= sixtyDaysFromNow;

    return isMidTermUpcoming || isExpirationUpcoming;
  });
}

/**
 * Calculate the recommended audit due date for a policy
 */
export function calculateAuditDueDate(policy: Policy): string {
  const effectiveFrom = new Date(policy.effectiveFrom);
  const effectiveTo = new Date(policy.effectiveTo);
  const policyDuration = effectiveTo.getTime() - effectiveFrom.getTime();
  const midTermDate = new Date(effectiveFrom.getTime() + policyDuration / 2);
  
  // Use mid-term date if it's in the future, otherwise use 30 days before expiration
  const now = new Date();
  if (midTermDate > now) {
    // Add 30 days to mid-term for audit completion window
    const dueDate = new Date(midTermDate.getTime() + 30 * 24 * 60 * 60 * 1000);
    return dueDate.toISOString();
  } else {
    // Use 30 days before expiration
    return new Date(effectiveTo.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
  }
}

/**
 * Create a new audit for a policy
 * Initializes timeline with 'Audit triggered' and 'Outreach sent' as DONE, rest as PENDING
 */
export function createAudit(policyId: string, auditType: AuditType = "VIRTUAL"): Audit {
  const policy = getPolicyById(policyId);
  if (!policy) {
    throw new Error(`Policy with id ${policyId} not found`);
  }

  const now = new Date();
  const triggeredAt = now.toISOString();
  const dueDate = calculateAuditDueDate(policy);
  
  // Generate a unique audit ID
  const auditId = `audit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  // Create initial timeline steps
  const steps: AuditStep[] = [
    {
      id: `${auditId}-step-1`,
      label: "Audit triggered",
      icon: "pas",
      timestamp: triggeredAt,
      status: "DONE",
    },
    {
      id: `${auditId}-step-2`,
      label: "Outreach sent to insured",
      icon: "email",
      timestamp: triggeredAt, // Same timestamp as triggered for demo
      status: "DONE",
    },
    {
      id: `${auditId}-step-3`,
      label: "Payroll data ingested",
      icon: "payroll",
      timestamp: "",
      status: "PENDING",
    },
    {
      id: `${auditId}-step-4`,
      label: "Documents received",
      icon: "docs",
      timestamp: "",
      status: "PENDING",
    },
    {
      id: `${auditId}-step-5`,
      label: "Virtual audit scheduled",
      icon: "calendar",
      timestamp: "",
      status: "PENDING",
    },
    {
      id: `${auditId}-step-6`,
      label: "Audit under review",
      icon: "review",
      timestamp: "",
      status: "PENDING",
    },
    {
      id: `${auditId}-step-7`,
      label: "Audit finalized",
      icon: "finalized",
      timestamp: "",
      status: "PENDING",
    },
  ];

  // Determine default auditor (for demo purposes)
  const auditors = ["Jane Doe", "John Smith"];
  const assignedAuditor = auditors[Math.floor(Math.random() * auditors.length)];

  // Create the audit
  const newAudit: Audit = {
    id: auditId,
    policyId: policyId,
    type: auditType,
    status: "IN_PROGRESS",
    triggeredAt: triggeredAt,
    dueDate: dueDate,
    assignedAuditor: assignedAuditor,
    predictedChangePercent: Math.floor(Math.random() * 15) + 5, // Random between 5-20%
    volatility: (["LOW", "MEDIUM", "HIGH"] as const)[Math.floor(Math.random() * 3)],
    steps: steps,
  };

  // Add to audits array (const arrays are still mutable)
  audits.push(newAudit);

  return newAudit;
}
