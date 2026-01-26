import {
  Policy,
  Audit,
  Document,
  AISuggestion,
  Quote,
  AnalyticsData,
  SyncStatus,
  Claim,
} from "./types";

/**
 * Helper function to generate dates relative to today
 * Makes it easy to create demo data that's always relevant
 */
function getDateRelativeToToday(daysOffset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().split('T')[0]; // Returns YYYY-MM-DD format
}

/**
 * Helper function to generate ISO timestamp relative to today
 */
function getTimestampRelativeToToday(daysOffset: number, hoursOffset: number = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  date.setHours(date.getHours() + hoursOffset);
  return date.toISOString();
}

export const policies: Policy[] = [
  {
    id: "policy-1",
    name: "Acme Construction, Inc.",
    policyNumber: "WC-123456",
    effectiveFrom: getDateRelativeToToday(-365), // Started 1 year ago
    effectiveTo: getDateRelativeToToday(0), // Expires today (will show as urgent)
    writtenPremium: 72500,
    classCodes: ["5606", "8810"],
    broker: "Smith & Co. Insurance",
    industry: "Construction",
    primaryState: "CA",
    additionalStates: ["NV", "OR"],
  },
  {
    id: "policy-2",
    name: "BrightBuild Renovations, LLC",
    policyNumber: "WC-654321",
    effectiveFrom: getDateRelativeToToday(-330), // Started ~11 months ago
    effectiveTo: getDateRelativeToToday(35), // Expires in 35 days
    writtenPremium: 48500,
    classCodes: ["5645"],
    broker: "Premier Risk Partners",
    industry: "Construction",
    primaryState: "CA",
  },
  {
    id: "policy-3",
    name: "Metro Manufacturing Corp",
    policyNumber: "WC-789012",
    effectiveFrom: getDateRelativeToToday(-340), // Started ~11 months ago
    effectiveTo: getDateRelativeToToday(25), // Expires in 25 days
    writtenPremium: 125000,
    classCodes: ["3631", "8810"],
    broker: "Smith & Co. Insurance",
    industry: "Manufacturing",
    primaryState: "CA",
  },
  {
    id: "policy-4",
    name: "Summit Roofing Services",
    policyNumber: "WC-345678",
    effectiveFrom: getDateRelativeToToday(-300), // Started ~10 months ago
    effectiveTo: getDateRelativeToToday(65), // Expires in 65 days
    writtenPremium: 95000,
    classCodes: ["5551"],
    broker: "Premier Risk Partners",
    industry: "Construction",
    primaryState: "CA",
  },
  {
    id: "policy-5",
    name: "Tech Solutions Group",
    policyNumber: "WC-901234",
    effectiveFrom: getDateRelativeToToday(-365), // Started 1 year ago
    effectiveTo: getDateRelativeToToday(0), // Expires today
    writtenPremium: 38000,
    classCodes: ["8810"],
    broker: "Main Street Brokers",
    industry: "Professional Services",
    primaryState: "CA",
  },
  {
    id: "policy-6",
    name: "Pacific Logistics LLC",
    policyNumber: "WC-567890",
    effectiveFrom: getDateRelativeToToday(-240), // Started ~8 months ago
    effectiveTo: getDateRelativeToToday(125), // Expires in ~4 months
    writtenPremium: 142000,
    classCodes: ["7358", "7380"],
    broker: "Smith & Co. Insurance",
    industry: "Transportation",
    primaryState: "CA",
  },
  {
    id: "policy-7",
    name: "Greenfield Landscaping",
    policyNumber: "WC-234567",
    effectiveFrom: getDateRelativeToToday(-300), // Started ~10 months ago
    effectiveTo: getDateRelativeToToday(65), // Expires in 65 days
    writtenPremium: 52000,
    classCodes: ["0042"],
    broker: "Premier Risk Partners",
    industry: "Landscaping",
    primaryState: "CA",
  },
  {
    id: "policy-8",
    name: "Industrial Welding Co",
    policyNumber: "WC-890123",
    effectiveFrom: getDateRelativeToToday(-350), // Started ~11.5 months ago
    effectiveTo: getDateRelativeToToday(15), // Expires in 15 days (urgent)
    writtenPremium: 168000,
    classCodes: ["3631", "3634"],
    broker: "Main Street Brokers",
    industry: "Manufacturing",
    primaryState: "CA",
  },
  {
    id: "policy-9",
    name: "Coastal Electric Services",
    policyNumber: "WC-456789",
    effectiveFrom: getDateRelativeToToday(-180), // Started 6 months ago (mid-term coming up)
    effectiveTo: getDateRelativeToToday(185), // Expires in ~6 months
    writtenPremium: 112000,
    classCodes: ["5190", "8810"],
    broker: "Smith & Co. Insurance",
    industry: "Electrical",
    primaryState: "CA",
    additionalStates: ["OR"],
  },
  {
    id: "policy-10",
    name: "Urban Plumbing Solutions",
    policyNumber: "WC-112233",
    effectiveFrom: getDateRelativeToToday(-150), // Started 5 months ago
    effectiveTo: getDateRelativeToToday(215), // Expires in ~7 months
    writtenPremium: 78000,
    classCodes: ["5183"],
    broker: "Premier Risk Partners",
    industry: "Plumbing",
    primaryState: "CA",
  },
  {
    id: "policy-11",
    name: "Mountain View Contractors",
    policyNumber: "WC-998877",
    effectiveFrom: getDateRelativeToToday(-200), // Started ~6.5 months ago
    effectiveTo: getDateRelativeToToday(165), // Expires in ~5.5 months
    writtenPremium: 195000,
    classCodes: ["5606", "5645", "8810"],
    broker: "Smith & Co. Insurance",
    industry: "Construction",
    primaryState: "CA",
    additionalStates: ["NV", "AZ"],
  },
  {
    id: "policy-12",
    name: "Pacific Food Services",
    policyNumber: "WC-445566",
    effectiveFrom: getDateRelativeToToday(-90), // Started 3 months ago
    effectiveTo: getDateRelativeToToday(275), // Expires in ~9 months
    writtenPremium: 64000,
    classCodes: ["9079", "8810"],
    broker: "Main Street Brokers",
    industry: "Food Service",
    primaryState: "CA",
  },
];

export const audits: Audit[] = [
  {
    id: "audit-1",
    policyId: "policy-1",
    type: "VIRTUAL",
    status: "IN_PROGRESS",
    triggeredAt: getTimestampRelativeToToday(-52, 10), // Triggered 52 days ago
    dueDate: getTimestampRelativeToToday(0, 0), // Due today
    assignedAuditor: "Jane Doe",
    predictedChangePercent: 12,
    volatility: "HIGH",
    misclassifiedWorkers: 4,
    premiumIncreaseIdentified: 18250,
    subcontractorCoisMissing: 3,
    stateExposures: [
      {
        state: "CA",
        classCode: "5606",
        description: "Contractor - project manager / construction exec",
        payroll: 570000,
      },
      {
        state: "NV",
        classCode: "5606",
        description: "Contractor - project manager / construction exec",
        payroll: 85000,
      },
      {
        state: "OR",
        classCode: "5606",
        description: "Contractor - project manager / construction exec",
        payroll: 65000,
      },
    ],
    steps: [
      {
        id: "step-1",
        label: "Audit triggered (PAS)",
        icon: "pas",
        timestamp: getTimestampRelativeToToday(-52, 10),
        status: "DONE",
      },
      {
        id: "step-2",
        label: "Outreach sent to insured",
        icon: "email",
        timestamp: getTimestampRelativeToToday(-51, 9),
        status: "DONE",
      },
      {
        id: "step-3",
        label: "Payroll connected (Gusto)",
        icon: "payroll",
        timestamp: getTimestampRelativeToToday(-50, 11),
        status: "DONE",
      },
      {
        id: "step-4",
        label: "Docs received",
        icon: "docs",
        timestamp: getTimestampRelativeToToday(-48, 14),
        status: "DONE",
      },
      {
        id: "step-5",
        label: "Virtual audit scheduled",
        icon: "calendar",
        timestamp: getTimestampRelativeToToday(-45, 16),
        status: "DONE",
      },
      {
        id: "step-6",
        label: "Audit under review",
        icon: "review",
        timestamp: getTimestampRelativeToToday(-43, 9),
        status: "DONE",
      },
    ],
  },
  {
    id: "audit-2",
    policyId: "policy-2",
    type: "SELF_SERVICE",
    status: "NOT_STARTED",
    triggeredAt: getTimestampRelativeToToday(37, 10), // Triggered 37 days from now
    dueDate: getTimestampRelativeToToday(68, 0), // Due in 68 days
    assignedAuditor: "John Smith",
    predictedChangePercent: 5,
    volatility: "MEDIUM",
    steps: [
      {
        id: "step-1",
        label: "Audit triggered (PAS)",
        icon: "pas",
        timestamp: getTimestampRelativeToToday(37, 10),
        status: "DONE",
      },
      {
        id: "step-2",
        label: "Outreach pending",
        icon: "email",
        timestamp: "",
        status: "PENDING",
      },
    ],
  },
  {
    id: "audit-3",
    policyId: "policy-3",
    type: "VIRTUAL",
    status: "IN_PROGRESS",
    triggeredAt: getTimestampRelativeToToday(-48, 14), // Triggered 48 days ago
    dueDate: getTimestampRelativeToToday(3, 0), // Due in 3 days
    assignedAuditor: "Jane Doe",
    predictedChangePercent: 8,
    volatility: "MEDIUM",
    steps: [
      {
        id: "step-1",
        label: "Audit triggered (PAS)",
        icon: "pas",
        timestamp: getTimestampRelativeToToday(-48, 14),
        status: "DONE",
      },
      {
        id: "step-2",
        label: "Outreach sent to insured",
        icon: "email",
        timestamp: getTimestampRelativeToToday(-47, 9),
        status: "DONE",
      },
      {
        id: "step-3",
        label: "Payroll connected (ADP)",
        icon: "payroll",
        timestamp: getTimestampRelativeToToday(-46, 10),
        status: "DONE",
      },
      {
        id: "step-4",
        label: "Docs received",
        icon: "docs",
        timestamp: getTimestampRelativeToToday(-44, 11),
        status: "DONE",
      },
      {
        id: "step-5",
        label: "Virtual audit scheduled",
        icon: "calendar",
        timestamp: "",
        status: "PENDING",
      },
    ],
  },
  {
    id: "audit-4",
    policyId: "policy-4",
    type: "FIELD",
    status: "NOT_STARTED",
    triggeredAt: getTimestampRelativeToToday(54, 8), // Triggered 54 days from now
    dueDate: getTimestampRelativeToToday(84, 0), // Due in 84 days
    assignedAuditor: "John Smith",
    predictedChangePercent: 15,
    volatility: "HIGH",
    steps: [
      {
        id: "step-1",
        label: "Audit triggered (PAS)",
        icon: "pas",
        timestamp: getTimestampRelativeToToday(54, 8),
        status: "DONE",
      },
      {
        id: "step-2",
        label: "Outreach pending",
        icon: "email",
        timestamp: "",
        status: "PENDING",
      },
    ],
  },
  {
    id: "audit-5",
    policyId: "policy-5",
    type: "SELF_SERVICE",
    status: "COMPLETED",
    triggeredAt: getTimestampRelativeToToday(-68, 10), // Triggered 68 days ago
    dueDate: getTimestampRelativeToToday(-38, 0), // Due 38 days ago (completed)
    assignedAuditor: "Jane Doe",
    predictedChangePercent: 3,
    volatility: "LOW",
    misclassifiedWorkers: 0,
    premiumIncreaseIdentified: 0,
    subcontractorCoisMissing: 0,
    steps: [
      {
        id: "step-1",
        label: "Audit triggered (PAS)",
        icon: "pas",
        timestamp: getTimestampRelativeToToday(-68, 10),
        status: "DONE",
      },
      {
        id: "step-2",
        label: "Outreach sent to insured",
        icon: "email",
        timestamp: getTimestampRelativeToToday(-67, 9),
        status: "DONE",
      },
      {
        id: "step-3",
        label: "Self-service portal completed",
        icon: "docs",
        timestamp: getTimestampRelativeToToday(-63, 14),
        status: "DONE",
      },
      {
        id: "step-4",
        label: "Audit completed",
        icon: "review",
        timestamp: getTimestampRelativeToToday(-58, 16),
        status: "DONE",
      },
    ],
  },
  {
    id: "audit-6",
    policyId: "policy-6",
    type: "VIRTUAL",
    status: "IN_PROGRESS",
    triggeredAt: getTimestampRelativeToToday(-45, 11), // Triggered 45 days ago
    dueDate: getTimestampRelativeToToday(3, 0), // Due in 3 days
    assignedAuditor: "John Smith",
    predictedChangePercent: 10,
    volatility: "MEDIUM",
    steps: [
      {
        id: "step-1",
        label: "Audit triggered (PAS)",
        icon: "pas",
        timestamp: getTimestampRelativeToToday(-45, 11),
        status: "DONE",
      },
      {
        id: "step-2",
        label: "Outreach sent to insured",
        icon: "email",
        timestamp: getTimestampRelativeToToday(-44, 8),
        status: "DONE",
      },
      {
        id: "step-3",
        label: "Payroll connected (ADP)",
        icon: "payroll",
        timestamp: getTimestampRelativeToToday(-43, 13),
        status: "DONE",
      },
      {
        id: "step-4",
        label: "Docs received",
        icon: "docs",
        timestamp: "",
        status: "PENDING",
      },
    ],
  },
  {
    id: "audit-7",
    policyId: "policy-7",
    type: "SELF_SERVICE",
    status: "NOT_STARTED",
    triggeredAt: getTimestampRelativeToToday(59, 9), // Triggered 59 days from now
    dueDate: getTimestampRelativeToToday(89, 0), // Due in 89 days
    assignedAuditor: "Jane Doe",
    predictedChangePercent: 6,
    volatility: "LOW",
    steps: [
      {
        id: "step-1",
        label: "Audit triggered (PAS)",
        icon: "pas",
        timestamp: getTimestampRelativeToToday(59, 9),
        status: "DONE",
      },
      {
        id: "step-2",
        label: "Outreach pending",
        icon: "email",
        timestamp: "",
        status: "PENDING",
      },
    ],
  },
  {
    id: "audit-8",
    policyId: "policy-8",
    type: "VIRTUAL",
    status: "IN_PROGRESS",
    triggeredAt: getTimestampRelativeToToday(-50, 15), // Triggered 50 days ago
    dueDate: getTimestampRelativeToToday(-4, 0), // Due 4 days ago (overdue)
    assignedAuditor: "John Smith",
    predictedChangePercent: 14,
    volatility: "HIGH",
    misclassifiedWorkers: 2,
    premiumIncreaseIdentified: 25750,
    subcontractorCoisMissing: 1,
    steps: [
      {
        id: "step-1",
        label: "Audit triggered (PAS)",
        icon: "pas",
        timestamp: getTimestampRelativeToToday(-50, 15),
        status: "DONE",
      },
      {
        id: "step-2",
        label: "Outreach sent to insured",
        icon: "email",
        timestamp: getTimestampRelativeToToday(-49, 10),
        status: "DONE",
      },
      {
        id: "step-3",
        label: "Payroll connected (Gusto)",
        icon: "payroll",
        timestamp: getTimestampRelativeToToday(-48, 11),
        status: "DONE",
      },
      {
        id: "step-4",
        label: "Docs received",
        icon: "docs",
        timestamp: getTimestampRelativeToToday(-46, 14),
        status: "DONE",
      },
      {
        id: "step-5",
        label: "Virtual audit scheduled",
        icon: "calendar",
        timestamp: getTimestampRelativeToToday(-44, 16),
        status: "DONE",
      },
      {
        id: "step-6",
        label: "Audit under review",
        icon: "review",
        timestamp: "",
        status: "PENDING",
      },
    ],
  },
];

export const documents: Document[] = [
  {
    id: "doc-1",
    auditId: "audit-1",
    type: "PAYROLL",
    name: "Gusto Payroll Report 2025",
    status: "PARSED",
  },
  {
    id: "doc-2",
    auditId: "audit-1",
    type: "TAX",
    name: "IRS 941 – Q1–Q4",
    status: "PARSED",
  },
  {
    id: "doc-3",
    auditId: "audit-1",
    type: "SUBS",
    name: "Subcontractor Ledger",
    status: "PARSED",
  },
  {
    id: "doc-4",
    auditId: "audit-1",
    type: "COI",
    name: "Certificates of Insurance",
    status: "MISSING",
  },
  {
    id: "doc-5",
    auditId: "audit-2",
    type: "PAYROLL",
    name: "ADP Payroll Export 2025",
    status: "RECEIVED",
  },
  {
    id: "doc-6",
    auditId: "audit-3",
    type: "PAYROLL",
    name: "ADP Payroll Report Q1-Q4 2025",
    status: "PARSED",
  },
  {
    id: "doc-7",
    auditId: "audit-3",
    type: "TAX",
    name: "IRS 941 Forms - All Quarters",
    status: "PARSED",
  },
  {
    id: "doc-8",
    auditId: "audit-3",
    type: "SUBS",
    name: "Subcontractor Payment Records",
    status: "RECEIVED",
  },
  {
    id: "doc-9",
    auditId: "audit-6",
    type: "PAYROLL",
    name: "Paychex Payroll Summary 2025",
    status: "RECEIVED",
  },
  {
    id: "doc-10",
    auditId: "audit-6",
    type: "TAX",
    name: "State Tax Filings",
    status: "MISSING",
  },
  {
    id: "doc-11",
    auditId: "audit-8",
    type: "PAYROLL",
    name: "Gusto Payroll Export 2025",
    status: "PARSED",
  },
  {
    id: "doc-12",
    auditId: "audit-8",
    type: "TAX",
    name: "IRS 941 - Q1-Q4",
    status: "PARSED",
  },
  {
    id: "doc-13",
    auditId: "audit-8",
    type: "COI",
    name: "Subcontractor Certificates",
    status: "RECEIVED",
  },
];

export const aiSuggestions: AISuggestion[] = [
  {
    id: "ai-1",
    auditId: "audit-1",
    category: "MISCLASSIFICATION",
    title: "Possible misclassification of project managers",
    description:
      "Current classification uses 8810 (clerical only), but call transcript and payroll indicate project managers make regular site visits to active construction locations. Consider reclassifying to 5606.",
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
    id: "ai-2",
    auditId: "audit-1",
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
      {
        manualType: "STATE",
        jurisdiction: "CA",
        section: "WCIRB Rule 3",
        description: "California-specific rules for subcontractor coverage",
      },
    ],
  },
  {
    id: "ai-3",
    auditId: "audit-1",
    category: "ENDORSEMENT",
    title: "Recommend mid-term exposure review endorsement",
    description:
      "Given high audit volatility and recent expansion into roofing, consider endorsement requiring mid-term payroll review.",
    impactEstimate: "No direct premium impact, improves control",
    impactDelta: 0,
    accepted: false,
  },
  {
    id: "ai-4",
    auditId: "audit-1",
    category: "STATE_ALLOCATION",
    title: "Multi-state payroll segregation verified",
    description:
      "Payroll has been correctly segregated by state: CA ($570k), NV ($85k), OR ($65k). Allocations match state-specific class code requirements per NCCI Basic Manual.",
    impactEstimate: "No premium impact - correct allocation",
    impactDelta: 0,
    accepted: false,
    manualRefs: [
      {
        manualType: "BASIC",
        jurisdiction: "NCCI",
        section: "Rule 4-C",
        description: "Multi-state operations require state-by-state payroll allocation",
      },
      {
        manualType: "STATE",
        jurisdiction: "CA",
        section: "WCIRB Rule 4",
        description: "California payroll allocation rules",
      },
      {
        manualType: "STATE",
        jurisdiction: "NV",
        section: "NCCI NV Manual",
        description: "Nevada state-specific allocation requirements",
      },
    ],
  },
  {
    id: "ai-5",
    auditId: "audit-1",
    category: "CLAIMS_MISMATCH",
    title: "Claims data indicates class code discrepancy",
    description:
      "Three claims (CLM-001, CLM-002, CLM-003) show injuries occurring in construction activities (fall from height, vehicle accident, slip and fall), but policy shows 8810 (clerical) for these employees. Claims data suggests these employees should be classified under 5606 (construction).",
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
      {
        manualType: "SCOPES",
        jurisdiction: "NCCI",
        section: "Class 5606",
        description: "Contractor classification for employees performing construction work",
      },
    ],
  },
  {
    id: "ai-6",
    auditId: "audit-2",
    category: "MISCLASSIFICATION",
    title: "Potential misclassification of renovation workers",
    description:
      "Payroll data shows workers performing both interior and exterior renovation work, but all classified under 5645. Consider splitting between 5645 (interior) and 5606 (exterior) based on actual work performed.",
    impactEstimate: "+$2,800 est. additional premium",
    impactDelta: 2800,
    accepted: false,
    manualRefs: [
      {
        manualType: "BASIC",
        jurisdiction: "NCCI",
        section: "Rule 3-A",
        description: "Classification based on actual work location and type",
      },
      {
        manualType: "SCOPES",
        jurisdiction: "NCCI",
        section: "Class 5645",
        description: "Interior carpentry and renovation work",
      },
    ],
  },
  {
    id: "ai-7",
    auditId: "audit-3",
    category: "CLAIMS_MISMATCH",
    title: "Claims suggest additional class code needed",
    description:
      "Claims CLM-007 and CLM-008 show injuries in manufacturing operations (3631), but payroll indicates some employees may be performing clerical duties. Review job descriptions to ensure proper classification.",
    impactEstimate: "+$3,100 est. additional premium",
    impactDelta: 3100,
    accepted: false,
    claimIdsReferenced: ["claim-7", "claim-8"],
    manualRefs: [
      {
        manualType: "BASIC",
        jurisdiction: "NCCI",
        section: "Rule 3-A",
        description: "Classification must match actual work performed",
      },
    ],
  },
  {
    id: "ai-8",
    auditId: "audit-6",
    category: "MISSING_EXPOSURE",
    title: "Missing driver classification",
    description:
      "Payroll shows vehicle expenses but no driver payroll allocated. Review if drivers should be classified under 7380 (commercial drivers) or if vehicle expenses represent subcontractor payments.",
    impactEstimate: "Requires review - potential exposure gap",
    impactDelta: 4200,
    accepted: false,
    manualRefs: [
      {
        manualType: "BASIC",
        jurisdiction: "NCCI",
        section: "Rule 2-C",
        description: "All employees must be classified based on work performed",
      },
      {
        manualType: "SCOPES",
        jurisdiction: "NCCI",
        section: "Class 7380",
        description: "Commercial drivers and delivery personnel",
      },
    ],
  },
  {
    id: "ai-9",
    auditId: "audit-8",
    category: "MISCLASSIFICATION",
    title: "Welding operations classification review",
    description:
      "Current classification uses 3631 (general manufacturing) and 3634 (welding), but payroll distribution suggests some welding operations may be misclassified. Review actual work performed vs. class code assignments.",
    impactEstimate: "+$5,600 est. additional premium",
    impactDelta: 5600,
    accepted: false,
    manualRefs: [
      {
        manualType: "BASIC",
        jurisdiction: "NCCI",
        section: "Rule 3-A",
        description: "Classification based on specific operations performed",
      },
      {
        manualType: "SCOPES",
        jurisdiction: "NCCI",
        section: "Class 3634",
        description: "Welding operations - specific classification requirements",
      },
    ],
  },
];

export const quotes: Quote[] = [
  {
    id: "quote-1",
    prospectName: "BrightBuild Renovations, LLC",
    state: "CA",
    industry: "Construction",
    estimatedPayroll: 600000,
    manualClassCodes: ["5645"],
    suggestedClassCodes: [
      {
        code: "5606",
        description: "Contractor - project manager / construction exec",
        confidence: 0.78,
      },
      {
        code: "8810",
        description: "Clerical office employees",
        confidence: 0.62,
      },
    ],
    predictedAuditChangePercentRange: [8, 15],
    volatility: "HIGH",
    reasoning: [
      "Segment: small-to-mid construction accounts with similar profiles have averaged +11% audit uplift.",
      "Broker: 68% of accounts placed by this broker had audit uplift >10%.",
      "New business with no prior audited exposure in our book.",
    ],
  },
  {
    id: "quote-2",
    prospectName: "Advanced Manufacturing Solutions",
    state: "CA",
    industry: "Manufacturing",
    estimatedPayroll: 850000,
    manualClassCodes: ["3631"],
    suggestedClassCodes: [
      {
        code: "3634",
        description: "Welding operations",
        confidence: 0.85,
      },
      {
        code: "8810",
        description: "Clerical office employees",
        confidence: 0.72,
      },
    ],
    predictedAuditChangePercentRange: [5, 12],
    volatility: "MEDIUM",
    reasoning: [
      "Industry segment shows moderate audit volatility with average +7% uplift.",
      "Similar manufacturing accounts have shown class code refinement during audits.",
      "Payroll distribution suggests potential for additional class codes.",
    ],
  },
  {
    id: "quote-3",
    prospectName: "Pacific Delivery Services",
    state: "CA",
    industry: "Transportation",
    estimatedPayroll: 420000,
    manualClassCodes: ["7358"],
    suggestedClassCodes: [
      {
        code: "7380",
        description: "Commercial drivers - local delivery",
        confidence: 0.92,
      },
      {
        code: "8810",
        description: "Clerical and dispatch employees",
        confidence: 0.68,
      },
    ],
    predictedAuditChangePercentRange: [3, 8],
    volatility: "LOW",
    reasoning: [
      "Transportation segment typically shows low audit volatility.",
      "Clear separation between drivers and office staff reduces classification risk.",
      "Established business with consistent operations.",
    ],
  },
];

export const analyticsData: AnalyticsData = {
  upliftByIndustry: [
    {
      id: "ind-1",
      label: "Construction",
      avgAuditUpliftPercent: 11.4,
      avgDisputeRatePercent: 7.2,
    },
    {
      id: "ind-2",
      label: "Manufacturing",
      avgAuditUpliftPercent: 6.1,
      avgDisputeRatePercent: 4.3,
    },
    {
      id: "ind-3",
      label: "Professional Services",
      avgAuditUpliftPercent: 2.5,
      avgDisputeRatePercent: 1.1,
    },
  ],
  upliftByBroker: [
    {
      id: "brk-1",
      label: "Smith & Co. Insurance",
      avgAuditUpliftPercent: 9.8,
      avgDisputeRatePercent: 6.0,
    },
    {
      id: "brk-2",
      label: "Premier Risk Partners",
      avgAuditUpliftPercent: 7.3,
      avgDisputeRatePercent: 5.1,
    },
    {
      id: "brk-3",
      label: "Main Street Brokers",
      avgAuditUpliftPercent: 3.2,
      avgDisputeRatePercent: 2.0,
    },
  ],
  topRecoverySegments: [
    {
      id: "seg-1",
      label: "Small construction – 5–25 employees",
      avgAuditUpliftPercent: 13.2,
      avgDisputeRatePercent: 8.5,
    },
    {
      id: "seg-2",
      label: "Contractors using uninsured subs",
      avgAuditUpliftPercent: 15.9,
      avgDisputeRatePercent: 10.1,
    },
  ],
};

export const claims: Claim[] = [
  {
    id: "claim-1",
    policyId: "policy-1",
    employeeId: "emp-001",
    state: "CA",
    classCodeAtInjury: "8810",
    jobTitle: "Project Manager",
    description: "Fall from height while inspecting construction site",
    dateOfInjury: getDateRelativeToToday(-160), // ~5 months ago
    natureOfInjury: "Fractured wrist",
    causeOfInjury: "Fall from scaffold",
    partOfBody: "Right wrist",
    source: "FROI",
    claimNumber: "CLM-001",
    severity: "LOST_TIME",
  },
  {
    id: "claim-2",
    policyId: "policy-1",
    employeeId: "emp-002",
    state: "CA",
    classCodeAtInjury: "8810",
    jobTitle: "Site Supervisor",
    description: "Vehicle accident while driving between job sites",
    dateOfInjury: getDateRelativeToToday(-122), // ~4 months ago
    natureOfInjury: "Whiplash, back strain",
    causeOfInjury: "Rear-end collision in company vehicle",
    partOfBody: "Neck, lower back",
    source: "FROI",
    claimNumber: "CLM-002",
    severity: "LOST_TIME",
  },
  {
    id: "claim-3",
    policyId: "policy-1",
    employeeId: "emp-003",
    state: "CA",
    classCodeAtInjury: "8810",
    jobTitle: "Construction Manager",
    description: "Slip and fall on wet concrete at construction site",
    dateOfInjury: getDateRelativeToToday(-106), // ~3.5 months ago
    natureOfInjury: "Sprained ankle",
    causeOfInjury: "Slipped on wet surface",
    partOfBody: "Left ankle",
    source: "SROI",
    claimNumber: "CLM-003",
    severity: "MEDICAL_ONLY",
  },
  {
    id: "claim-4",
    policyId: "policy-1",
    employeeId: "emp-004",
    state: "NV",
    classCodeAtInjury: "5606",
    jobTitle: "Foreman",
    description: "Lifting heavy materials",
    dateOfInjury: getDateRelativeToToday(-194), // ~6.5 months ago
    natureOfInjury: "Lower back strain",
    causeOfInjury: "Lifting heavy boxes",
    partOfBody: "Lower back",
    source: "FROI",
    claimNumber: "CLM-004",
    severity: "LOST_TIME",
  },
  {
    id: "claim-5",
    policyId: "policy-2",
    employeeId: "emp-101",
    state: "CA",
    classCodeAtInjury: "5645",
    jobTitle: "Carpenter",
    description: "Cut hand with circular saw",
    dateOfInjury: getDateRelativeToToday(-94), // ~3 months ago
    natureOfInjury: "Laceration to left hand",
    causeOfInjury: "Contact with cutting tool",
    partOfBody: "Left hand",
    source: "FROI",
    claimNumber: "CLM-005",
    severity: "LOST_TIME",
  },
  {
    id: "claim-6",
    policyId: "policy-2",
    employeeId: "emp-102",
    state: "CA",
    classCodeAtInjury: "5645",
    jobTitle: "Construction Worker",
    description: "Struck by falling object",
    dateOfInjury: getDateRelativeToToday(-78), // ~2.5 months ago
    natureOfInjury: "Head contusion",
    causeOfInjury: "Struck by falling material",
    partOfBody: "Head",
    source: "FROI",
    claimNumber: "CLM-006",
    severity: "MEDICAL_ONLY",
  },
  {
    id: "claim-7",
    policyId: "policy-3",
    employeeId: "emp-201",
    state: "CA",
    classCodeAtInjury: "3631",
    jobTitle: "Machine Operator",
    description: "Caught in machinery",
    dateOfInjury: getDateRelativeToToday(-126), // ~4 months ago
    natureOfInjury: "Crush injury to fingers",
    causeOfInjury: "Caught in press machine",
    partOfBody: "Right hand fingers",
    source: "FROI",
    claimNumber: "CLM-007",
    severity: "PERM_PARTIAL",
  },
  {
    id: "claim-8",
    policyId: "policy-3",
    employeeId: "emp-202",
    state: "CA",
    classCodeAtInjury: "3631",
    jobTitle: "Welder",
    description: "Burns from welding sparks",
    dateOfInjury: getDateRelativeToToday(-71), // ~2.5 months ago
    natureOfInjury: "Second degree burns",
    causeOfInjury: "Contact with hot metal",
    partOfBody: "Arms, face",
    source: "SROI",
    claimNumber: "CLM-008",
    severity: "MEDICAL_ONLY",
  },
  {
    id: "claim-9",
    policyId: "policy-11",
    employeeId: "emp-301",
    state: "CA",
    classCodeAtInjury: "5606",
    jobTitle: "Site Manager",
    description: "Fall from ladder",
    dateOfInjury: getDateRelativeToToday(-84), // ~2.5 months ago
    natureOfInjury: "Fractured ankle",
    causeOfInjury: "Fall from height",
    partOfBody: "Right ankle",
    source: "FROI",
    claimNumber: "CLM-009",
    severity: "LOST_TIME",
  },
];

// PAS Integration Sync Status
// Using a function to generate fresh timestamps for demo purposes
export function getPasSyncStatus(): SyncStatus {
  const now = new Date();
  // Simulate sync happening 2-5 minutes ago for demo
  const syncTime = new Date(now.getTime() - (2 + Math.random() * 3) * 60 * 1000);
  
  return {
    system: "Guidewire",
    lastSyncedAt: syncTime.toISOString(),
    status: "ACTIVE",
    policiesMonitored: policies.length,
    lastPolicyDetected: "2025-12-10T14:32:18Z", // Most recent policy detected
  };
}

// For components that need a static reference
export const pasSyncStatus: SyncStatus = getPasSyncStatus();
