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
  DocumentType,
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
 * Setup PAS integration (mock function for demo)
 */
export function setupPasIntegration(connectionUrl: string, apiKey: string): void {
  // In a real implementation, this would establish a connection
  // For demo purposes, we just store it in localStorage
  localStorage.setItem("pas_connection_url", connectionUrl);
  localStorage.setItem("pas_api_key", apiKey);
  localStorage.setItem("pas_integration_active", "true");
}

/**
 * Import policies from PAS integration (mock function)
 * Returns the imported policies
 */
export function importPoliciesFromPas(): Policy[] {
  // Generate some mock policies for demo
  const now = new Date();
  const newPolicies: Policy[] = [
    {
      id: `policy-imported-${Date.now()}-1`,
      name: "Dynamic Construction Group",
      policyNumber: `WC-${Math.floor(Math.random() * 1000000)}`,
      effectiveFrom: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      effectiveTo: new Date(now.getTime() + 185 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      writtenPremium: 85000,
      classCodes: ["5606", "8810"],
      broker: "Smith & Co. Insurance",
      industry: "Construction",
      primaryState: "CA",
    },
    {
      id: `policy-imported-${Date.now()}-2`,
      name: "Advanced Manufacturing Solutions",
      policyNumber: `WC-${Math.floor(Math.random() * 1000000)}`,
      effectiveFrom: new Date(now.getTime() - 120 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      effectiveTo: new Date(now.getTime() + 245 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      writtenPremium: 145000,
      classCodes: ["3631", "8810"],
      broker: "Premier Risk Partners",
      industry: "Manufacturing",
      primaryState: "CA",
    },
    {
      id: `policy-imported-${Date.now()}-3`,
      name: "Elite Services LLC",
      policyNumber: `WC-${Math.floor(Math.random() * 1000000)}`,
      effectiveFrom: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      effectiveTo: new Date(now.getTime() + 275 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      writtenPremium: 62000,
      classCodes: ["8810"],
      broker: "Main Street Brokers",
      industry: "Professional Services",
      primaryState: "CA",
    },
  ];

  // Add policies to the array (const arrays can still be mutated)
  policies.push(...newPolicies);
  return newPolicies;
}

/**
 * Import policies from uploaded file (mock function)
 * Returns the imported policies
 */
export function importPoliciesFromFile(_file: File): Policy[] {
  // In a real implementation, this would parse the CSV/Excel file
  // For demo purposes, we generate mock policies based on the file
  // The file parameter is prefixed with _ to indicate it's intentionally unused in this mock
  const now = new Date();
  const newPolicies: Policy[] = [
    {
      id: `policy-file-${Date.now()}-1`,
      name: "Acme Construction, Inc.",
      policyNumber: "WC-123456",
      effectiveFrom: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      effectiveTo: new Date(now.getTime() + 0 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      writtenPremium: 72500,
      classCodes: ["5606", "8810"],
      broker: "Smith & Co. Insurance",
      industry: "Construction",
      primaryState: "CA",
      additionalStates: ["NV", "OR"],
    },
    {
      id: `policy-file-${Date.now()}-2`,
      name: "BrightBuild Renovations, LLC",
      policyNumber: "WC-654321",
      effectiveFrom: new Date(now.getTime() - 330 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      effectiveTo: new Date(now.getTime() + 35 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      writtenPremium: 48500,
      classCodes: ["5645"],
      broker: "Premier Risk Partners",
      industry: "Construction",
      primaryState: "CA",
    },
    {
      id: `policy-file-${Date.now()}-3`,
      name: "Metro Manufacturing Corp",
      policyNumber: "WC-789012",
      effectiveFrom: new Date(now.getTime() - 340 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      effectiveTo: new Date(now.getTime() + 25 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      writtenPremium: 125000,
      classCodes: ["3631", "8810"],
      broker: "Smith & Co. Insurance",
      industry: "Manufacturing",
      primaryState: "CA",
    },
  ];

  // Add policies to the array
  policies.push(...newPolicies);
  return newPolicies;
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

/**
 * Upload a meeting recording (file or link) and process it
 * Returns the created document and any new AI suggestions generated
 */
export function uploadMeetingRecording(
  auditId: string,
  fileOrLink: File | string
): { document: Document; newSuggestions: AISuggestion[] } {
  const audit = getAuditById(auditId);
  if (!audit) {
    throw new Error(`Audit with id ${auditId} not found`);
  }

  const docId = `doc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const isLink = typeof fileOrLink === "string";

  const newDocument: Document = {
    id: docId,
    auditId: auditId,
    type: "MEETING_RECORDING",
    name: isLink
      ? "Meeting Recording (Link)"
      : `Meeting Recording - ${(fileOrLink as File).name}`,
    status: "PARSED", // Immediately parsed after processing
    url: isLink ? fileOrLink : undefined,
  };

  documents.push(newDocument);

  // Update timeline steps when meeting recording is uploaded
  updateAuditTimeline(auditId);

  // Check if all documents are uploaded and generate findings
  // This will generate findings if all required documents are now parsed
  checkAndGenerateFindings(auditId);

  // Return empty suggestions array - findings will be generated by checkAndGenerateFindings
  return { document: newDocument, newSuggestions: [] };
}

/**
 * Upload a document (file or link) for a specific document type
 * Updates existing document if found, otherwise creates new one
 */
export function uploadDocument(
  auditId: string,
  documentType: DocumentType,
  fileOrLink: File | string
): Document {
  const audit = getAuditById(auditId);
  if (!audit) {
    throw new Error(`Audit with id ${auditId} not found`);
  }

  const isLink = typeof fileOrLink === "string";
  const fileName = isLink ? "Document Link" : (fileOrLink as File).name;

  // Check if document of this type already exists
  const existingDoc = documents.find(
    (doc) => doc.auditId === auditId && doc.type === documentType
  );

  let document: Document;
  if (existingDoc) {
    // Update existing document
    existingDoc.name = fileName;
    existingDoc.status = "RECEIVED";
    existingDoc.url = isLink ? fileOrLink : undefined;
    document = existingDoc;
  } else {
    // Create new document
    const docId = `doc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newDocument: Document = {
      id: docId,
      auditId: auditId,
      type: documentType,
      name: fileName,
      status: "RECEIVED",
      url: isLink ? fileOrLink : undefined,
    };

    documents.push(newDocument);
    document = newDocument;
  }

  // Update timeline steps when document is received
  updateAuditTimeline(auditId);

  return document;
}

/**
 * Mark virtual audit scheduled step as done
 * This is called when a meeting is scheduled (Zoom/Teams)
 */
export function markVirtualAuditScheduled(auditId: string) {
  const audit = getAuditById(auditId);
  if (!audit) return;

  const virtualAuditStep = audit.steps.find((step) => step.label === "Virtual audit scheduled");
  if (virtualAuditStep && virtualAuditStep.status === "PENDING") {
    virtualAuditStep.status = "DONE";
    virtualAuditStep.timestamp = new Date().toISOString();
  }
}

/**
 * Update audit timeline steps based on document status
 */
function updateAuditTimeline(auditId: string) {
  const audit = getAuditById(auditId);
  if (!audit) return;

  const auditDocuments = getDocumentsByAuditId(auditId);
  const now = new Date().toISOString();

  // Check if payroll is uploaded and parsed
  const payrollDoc = auditDocuments.find((d) => d.type === "PAYROLL");
  if (payrollDoc && payrollDoc.status === "PARSED") {
    const payrollStep = audit.steps.find((step) => step.label === "Payroll data ingested");
    if (payrollStep && payrollStep.status === "PENDING") {
      payrollStep.status = "DONE";
      payrollStep.timestamp = now;
    }
  }

  // Check if all required documents (PAYROLL, SUBS, COI) are received
  const requiredDocTypes: DocumentType[] = ["PAYROLL", "SUBS", "COI"];
  const allDocsReceived = requiredDocTypes.every((type) => {
    const doc = auditDocuments.find((d) => d.type === type);
    return doc && (doc.status === "RECEIVED" || doc.status === "PARSED");
  });
  
  if (allDocsReceived) {
    const docsReceivedStep = audit.steps.find((step) => step.label === "Documents received");
    if (docsReceivedStep && docsReceivedStep.status === "PENDING") {
      docsReceivedStep.status = "DONE";
      docsReceivedStep.timestamp = now;
    }
  }

  // Check if meeting recording is uploaded
  const meetingRecordingDoc = auditDocuments.find((d) => d.type === "MEETING_RECORDING");
  if (meetingRecordingDoc && (meetingRecordingDoc.status === "RECEIVED" || meetingRecordingDoc.status === "PARSED")) {
    const virtualAuditStep = audit.steps.find((step) => step.label === "Virtual audit scheduled");
    if (virtualAuditStep && virtualAuditStep.status === "PENDING") {
      virtualAuditStep.status = "DONE";
      virtualAuditStep.timestamp = now;
    }
  }
}

/**
 * Connect to a payroll system and ingest data
 * Creates a payroll document and processes it automatically
 */
export function connectPayrollSystem(auditId: string, systemName: string): Document {
  const audit = getAuditById(auditId);
  if (!audit) {
    throw new Error(`Audit with id ${auditId} not found`);
  }

  // Check if payroll document already exists
  const existingPayrollDoc = documents.find(
    (doc) => doc.auditId === auditId && doc.type === "PAYROLL"
  );

  let payrollDoc: Document;
  if (existingPayrollDoc) {
    // Update existing document
    existingPayrollDoc.name = `${systemName} Payroll Integration`;
    existingPayrollDoc.status = "PARSED"; // Immediately parsed after integration
    payrollDoc = existingPayrollDoc;
  } else {
    // Create new document
    const docId = `doc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    payrollDoc = {
      id: docId,
      auditId: auditId,
      type: "PAYROLL",
      name: `${systemName} Payroll Integration`,
      status: "PARSED", // Immediately parsed after integration
    };
    documents.push(payrollDoc);
  }

  // Update timeline steps
  updateAuditTimeline(auditId);
  
  // Check if all documents are uploaded and generate findings
  checkAndGenerateFindings(auditId);
  
  return payrollDoc;
}

/**
 * Process a received document (simulate parsing)
 * Updates document status to PARSED
 */
export function processDocument(documentId: string): Document {
  const document = documents.find((doc) => doc.id === documentId);
  if (!document) {
    throw new Error(`Document with id ${documentId} not found`);
  }

  document.status = "PARSED";
  
  // Update timeline steps
  updateAuditTimeline(document.auditId);
  
  // Check if all documents are uploaded and generate findings
  checkAndGenerateFindings(document.auditId);
  
  return document;
}

/**
 * Check if all required documents are uploaded and generate AI findings
 */
function checkAndGenerateFindings(auditId: string) {
  const audit = getAuditById(auditId);
  if (!audit) return;

  const auditDocuments = getDocumentsByAuditId(auditId);
  const policy = getPolicyById(audit.policyId);
  if (!policy) return;

  // Required documents: PAYROLL, SUBS, COI, MEETING_RECORDING
  const requiredTypes: DocumentType[] = ["PAYROLL", "SUBS", "COI", "MEETING_RECORDING"];
  const hasAllDocuments = requiredTypes.every((type) => {
    const doc = auditDocuments.find((d) => d.type === type);
    return doc && doc.status === "PARSED";
  });

  // Only generate findings if all documents are parsed and we don't already have findings
  const existingSuggestions = getAISuggestionsByAuditId(auditId);
  if (hasAllDocuments && existingSuggestions.length === 0) {
    generateAuditFindings(auditId);
  }
}

/**
 * Generate AI findings for an audit once all documents are uploaded
 * Marks "Audit under review" as CURRENT (loading), then completes after 5 seconds
 */
function generateAuditFindings(auditId: string) {
  const audit = getAuditById(auditId);
  if (!audit) return;

  // Mark "Audit under review" as CURRENT (loading state)
  const reviewStep = audit.steps.find((step) => step.label === "Audit under review");
  if (reviewStep && reviewStep.status === "PENDING") {
    reviewStep.status = "CURRENT";
  }

  // Generate comprehensive AI findings based on all uploaded documents
  const newSuggestions: AISuggestion[] = [
    {
      id: `ai-${auditId}-${Date.now()}-1`,
      auditId: auditId,
      category: "MISCLASSIFICATION",
      title: "Possible misclassification of project managers",
      description:
        "Payroll data and meeting transcript indicate project managers make regular site visits to active construction locations. Current classification uses 8810 (clerical only), but should consider reclassifying to 5606.",
      impactEstimate: "+$4,500 est. additional premium",
      impactDelta: 4500,
      accepted: false,
      manualRefs: [
        {
          manualType: "BASIC",
          jurisdiction: "NCCI",
          section: "Rule 3-A",
          description: "Classification of employees based on work performed",
        },
        {
          manualType: "SCOPES",
          jurisdiction: "NCCI",
          section: "Class 5606",
          description: "Contractor classification includes project managers with field duties",
        },
      ],
    },
    {
      id: `ai-${auditId}-${Date.now()}-2`,
      auditId: auditId,
      category: "MISSING_EXPOSURE",
      title: "Uninsured roofing subcontractors",
      description:
        "Subcontractor ledger shows ~$150k in roofing subcontractor payments with no corresponding certificates of insurance on file. This represents unreported exposure.",
      impactEstimate: "High – exposure gap requires review",
      impactDelta: 3500,
      accepted: false,
      manualRefs: [
        {
          manualType: "BASIC",
          jurisdiction: "NCCI",
          section: "Rule 2-D",
          description: "Subcontractor exposure must be included if uninsured",
        },
      ],
    },
    {
      id: `ai-${auditId}-${Date.now()}-3`,
      auditId: auditId,
      category: "CLAIMS_MISMATCH",
      title: "Claims data indicates class code discrepancy",
      description:
        "Claims data shows injuries occurring in construction activities, but policy shows clerical classification for these employees. Claims suggest these employees should be classified under construction class codes.",
      impactEstimate: "+$6,200 est. additional premium",
      impactDelta: 6200,
      accepted: false,
      claimIdsReferenced: ["claim-1", "claim-2", "claim-3"],
      manualRefs: [
        {
          manualType: "BASIC",
          jurisdiction: "NCCI",
          section: "Rule 3-A",
          description: "Classification based on actual work performed, not job title",
        },
      ],
    },
  ];

  aiSuggestions.push(...newSuggestions);

  // Update audit with findings
  audit.misclassifiedWorkers = 4;
  audit.premiumIncreaseIdentified = newSuggestions.reduce((sum, s) => sum + s.impactDelta, 0);
  audit.subcontractorCoisMissing = 3;

  // After 5 seconds, mark "Audit under review" as DONE
  setTimeout(() => {
    const auditToUpdate = getAuditById(auditId);
    if (auditToUpdate) {
      const reviewStepToComplete = auditToUpdate.steps.find((step) => step.label === "Audit under review");
      if (reviewStepToComplete && reviewStepToComplete.status === "CURRENT") {
        reviewStepToComplete.status = "DONE";
        reviewStepToComplete.timestamp = new Date().toISOString();
      }
    }
  }, 5000);
}
