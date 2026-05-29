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
    // Pass AE — ties to the audited manual premium by class so the report's
    // per-class schedule reconciles: NC 5403 $1.05M×8.00 + SC 5474 $230k×7.00 +
    // VA 5183 $170k×6.00 = $110,300.
    writtenPremium: 110300,
    classCodes: ["5403", "5474", "5183", "5606", "8810"],
    broker: "Smith & Co. Insurance",
    industry: "Construction",
    primaryState: "NC",
    additionalStates: ["SC", "VA"],
  },
  {
    id: "policy-2",
    name: "BrightBuild Renovations, LLC",
    policyNumber: "WC-654321",
    effectiveFrom: getDateRelativeToToday(-330), // Started ~11 months ago
    effectiveTo: getDateRelativeToToday(35), // Expires in 35 days
    writtenPremium: 48500,
    classCodes: ["5645", "8810"],
    broker: "Premier Risk Partners",
    industry: "Construction",
    primaryState: "NC",
  },
  {
    id: "policy-3",
    name: "Keystone Concrete & Foundation",
    policyNumber: "WC-789012",
    effectiveFrom: getDateRelativeToToday(-340), // Started ~11 months ago
    effectiveTo: getDateRelativeToToday(25), // Expires in 25 days
    writtenPremium: 125000,
    classCodes: ["5213", "8810"],
    broker: "Smith & Co. Insurance",
    industry: "Concrete Contracting",
    primaryState: "VA",
  },
  {
    id: "policy-4",
    name: "Summit Roofing Services",
    policyNumber: "WC-345678",
    effectiveFrom: getDateRelativeToToday(-300), // Started ~10 months ago
    effectiveTo: getDateRelativeToToday(65), // Expires in 65 days
    writtenPremium: 95000,
    classCodes: ["5551", "8810"],
    broker: "Premier Risk Partners",
    industry: "Construction",
    primaryState: "NC",
  },
  {
    id: "policy-5",
    name: "Cornerstone Drywall & Painting",
    policyNumber: "WC-901234",
    effectiveFrom: getDateRelativeToToday(-365), // Started 1 year ago
    effectiveTo: getDateRelativeToToday(0), // Expires today
    writtenPremium: 38000,
    classCodes: ["5445", "5474", "8810"],
    broker: "Main Street Brokers",
    industry: "Drywall & Interior Finish",
    primaryState: "SC",
  },
  {
    id: "policy-6",
    name: "Bayview Framing & Carpentry",
    policyNumber: "WC-567890",
    effectiveFrom: getDateRelativeToToday(-240), // Started ~8 months ago
    effectiveTo: getDateRelativeToToday(125), // Expires in ~4 months
    writtenPremium: 142000,
    classCodes: ["5403", "5645"],
    broker: "Smith & Co. Insurance",
    industry: "Carpentry / Framing",
    primaryState: "NC",
  },
  {
    id: "policy-7",
    name: "Granite State Excavation & Sitework",
    policyNumber: "WC-234567",
    effectiveFrom: getDateRelativeToToday(-300), // Started ~10 months ago
    effectiveTo: getDateRelativeToToday(65), // Expires in 65 days
    writtenPremium: 52000,
    classCodes: ["6217"],
    broker: "Premier Risk Partners",
    industry: "Excavation / Site Prep",
    primaryState: "GA",
  },
  {
    id: "policy-8",
    name: "Ironworks Structural Steel",
    policyNumber: "WC-890123",
    effectiveFrom: getDateRelativeToToday(-350), // Started ~11.5 months ago
    effectiveTo: getDateRelativeToToday(15), // Expires in 15 days (urgent)
    writtenPremium: 168000,
    classCodes: ["5040", "3724"],
    broker: "Main Street Brokers",
    industry: "Structural Steel Erection",
    primaryState: "TN",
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
    primaryState: "SC",
    additionalStates: ["GA"],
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
    primaryState: "NC",
  },
  {
    id: "policy-11",
    name: "Mountain View Contractors",
    policyNumber: "WC-998877",
    effectiveFrom: getDateRelativeToToday(-200), // Started ~6.5 months ago
    effectiveTo: getDateRelativeToToday(165), // Expires in ~5.5 months
    writtenPremium: 128400,
    classCodes: ["5403", "5645", "5606", "8810"],
    broker: "Smith & Co. Insurance",
    industry: "Construction",
    primaryState: "NC",
    additionalStates: ["SC"],
  },
  {
    id: "policy-12",
    name: "Apex Glazing & Window Systems",
    policyNumber: "WC-445566",
    effectiveFrom: getDateRelativeToToday(-90), // Started 3 months ago
    effectiveTo: getDateRelativeToToday(275), // Expires in ~9 months
    writtenPremium: 64000,
    classCodes: ["5462", "8810"],
    broker: "Main Street Brokers",
    industry: "Glazing & Glass",
    primaryState: "VA",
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
    auditTypeRecommendation: {
      recommendedType: "VIRTUAL",
      reasoning:
        "Multi-state exposure (NC + SC + VA) and HIGH prior-audit volatility — needs a live conversation to walk class-code splits with the insured.",
      confidence: 78,
    },
    misclassifiedWorkers: 4,
    subcontractorCoisMissing: 3,
    priorAudit: {
      lastAuditDate: "Jan 15, 2025",
      additionalPremium: 5200,
      classCodeChangesCount: 1,
    },
    stateExposures: [
      {
        state: "NC",
        classCode: "5403",
        description: "Carpentry - commercial / detached one-or-two family",
        payroll: 1050000,
      },
      {
        state: "SC",
        classCode: "5474",
        description: "Painting - interior and exterior",
        payroll: 230000,
      },
      {
        state: "VA",
        classCode: "5183",
        description: "Plumbing - commercial / industrial",
        payroll: 170000,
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
    type: "VIRTUAL",
    status: "NOT_STARTED",
    triggeredAt: getTimestampRelativeToToday(37, 10), // Triggered 37 days from now
    dueDate: getTimestampRelativeToToday(68, 0), // Due in 68 days
    assignedAuditor: "John Smith",
    predictedChangePercent: 5,
    volatility: "MEDIUM",
    auditTypeRecommendation: {
      recommendedType: "VIRTUAL",
      reasoning:
        "Residential renovation account with payroll integration but COI gaps flagged in prior audit — virtual call lets the auditor walk the sub ledger before records are uploaded.",
      confidence: 68,
    },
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
    auditTypeRecommendation: {
      recommendedType: "VIRTUAL",
      reasoning:
        "$125K concrete contractor, no prior audit on file with Builders Mutual — a virtual call establishes baseline class-code splits before the first findings review.",
      confidence: 62,
    },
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
    status: "IN_PROGRESS",
    triggeredAt: getTimestampRelativeToToday(-60, 8), // Triggered 60 days ago
    dueDate: getTimestampRelativeToToday(30, 0), // Due in 30 days
    assignedAuditor: "M. Reyes",
    predictedChangePercent: 15,
    volatility: "HIGH",
    auditTypeRecommendation: {
      recommendedType: "FIELD",
      reasoning:
        "Roofing class 5551 concentrates risk on the crew working at height — on-site headcount verification is more reliable than a phone call, and prior-audit volatility was HIGH.",
      confidence: 88,
    },
    priorAudit: {
      lastAuditDate: "Mar 12, 2025",
      additionalPremium: 2100,
      classCodeChangesCount: 0,
    },
    stateExposures: [
      {
        state: "NC",
        classCode: "5551",
        description: "Roofing — all kinds, including residential, commercial",
        payroll: 430000,
      },
    ],
    steps: [
      {
        id: "step-1",
        label: "Audit triggered (PAS)",
        icon: "pas",
        timestamp: getTimestampRelativeToToday(-60, 8),
        status: "DONE",
      },
      {
        id: "step-2",
        label: "Outreach sent to insured",
        icon: "email",
        timestamp: getTimestampRelativeToToday(-58, 10),
        status: "DONE",
      },
      {
        id: "step-3",
        label: "Site visit completed (2026-04-15)",
        icon: "review",
        timestamp: "2026-04-15T11:25:00",
        status: "DONE",
      },
      {
        id: "step-4",
        label: "Field notes upload",
        icon: "docs",
        timestamp: "",
        status: "CURRENT",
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
    auditTypeRecommendation: {
      recommendedType: "SELF_SERVICE",
      reasoning:
        "$38K premium, single-state SC drywall account, LOW volatility and no class-code adjustments in the prior audit — mail-in payroll attestation is sufficient.",
      confidence: 82,
    },
    misclassifiedWorkers: 0,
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
        label: "Mail-in records received",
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
    auditTypeRecommendation: {
      recommendedType: "VIRTUAL",
      reasoning:
        "Carpentry / framing crew with payroll split across rough framing and finish work — virtual call resolves the class-code split without requiring an on-site visit.",
      confidence: 70,
    },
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
    auditTypeRecommendation: {
      recommendedType: "SELF_SERVICE",
      reasoning:
        "$52K excavation account, single-state GA, LOW volatility, no FROI claim activity in the policy term — self-service is the default for low-touch accounts.",
      confidence: 80,
    },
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
    auditTypeRecommendation: {
      recommendedType: "VIRTUAL",
      reasoning:
        "Class 5040 structural-steel erection with HIGH volatility — virtual call walks crew-code splits (5040 vs 5102) where prior audits have flagged misclassification.",
      confidence: 75,
    },
    misclassifiedWorkers: 2,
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
  // Mountain View Contractors — OCIP wrap-up project (Pass F / Scene 7 close montage)
  {
    id: "audit-11",
    policyId: "policy-11",
    type: "VIRTUAL",
    status: "IN_PROGRESS",
    triggeredAt: getTimestampRelativeToToday(-35, 9),
    dueDate: getTimestampRelativeToToday(25, 0),
    assignedAuditor: "Jane Doe",
    predictedChangePercent: 4,
    volatility: "MEDIUM",
    auditTypeRecommendation: {
      recommendedType: "VIRTUAL",
      reasoning:
        "OCIP wrap-up project — virtual call is required to walk the enrolled-vs-excluded sub list with the insured before the payroll register makes sense.",
      confidence: 72,
    },
    misclassifiedWorkers: 0,
    subcontractorCoisMissing: 0,
    isOcipProject: true,
    ocipProjectName: "Wilmington Town Center Phase 3",
    priorAudit: {
      lastAuditDate: "Nov 8, 2024",
      additionalPremium: -1800,
      classCodeChangesCount: 0,
    },
    stateExposures: [
      { state: "NC", classCode: "5403", description: "Carpentry — commercial", payroll: 1850000 },
      { state: "NC", classCode: "5645", description: "Carpentry — residential", payroll: 420000 },
    ],
    steps: [
      { id: "step-1", label: "Audit triggered (PAS)", icon: "pas", timestamp: getTimestampRelativeToToday(-35, 9), status: "DONE" },
      { id: "step-2", label: "Outreach sent to insured", icon: "email", timestamp: getTimestampRelativeToToday(-34, 10), status: "DONE" },
      { id: "step-3", label: "OCIP enrollment registry cross-referenced", icon: "docs", timestamp: getTimestampRelativeToToday(-30, 14), status: "DONE" },
      { id: "step-4", label: "Audit under review", icon: "review", timestamp: getTimestampRelativeToToday(-28, 11), status: "DONE" },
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
    receivedAt: "Jan 15, 2026",
    sizeBytes: 2_415_000,
    uploadedBy: "Gusto integration",
  },
  {
    id: "doc-2",
    auditId: "audit-1",
    type: "TAX",
    name: "IRS 941 – Q1–Q4",
    status: "PARSED",
    receivedAt: "Jan 22, 2026",
    sizeBytes: 184_000,
    uploadedBy: "Insured upload",
  },
  {
    id: "doc-3",
    auditId: "audit-1",
    type: "SUBS",
    name: "Subcontractor Ledger",
    status: "PARSED",
    receivedAt: "Feb 03, 2026",
    sizeBytes: 612_000,
    uploadedBy: "Insured upload",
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
  // Pass Q — Mountain View Contractors (audit-11) fixture documents so the
  // Documents tab isn't empty for the OCIP demo audit.
  {
    id: "doc-mv-1",
    auditId: "audit-11",
    type: "PAYROLL",
    name: "Gusto Payroll Report 2025",
    status: "PARSED",
    receivedAt: "Apr 22, 2026",
    sizeBytes: 1_850_000,
    uploadedBy: "Gusto integration",
  },
  {
    id: "doc-mv-2",
    auditId: "audit-11",
    type: "SUBS",
    name: "Mountain View Subcontractor Ledger",
    status: "PARSED",
    receivedAt: "Apr 24, 2026",
    sizeBytes: 488_000,
    uploadedBy: "Insured upload",
  },
  {
    id: "doc-mv-3",
    auditId: "audit-11",
    type: "COI",
    name: "Subcontractor COI Bundle (Q3 2025)",
    status: "PARSED",
    receivedAt: "Apr 24, 2026",
    sizeBytes: 1_240_000,
    uploadedBy: "Insured upload",
  },
  {
    id: "doc-mv-4",
    auditId: "audit-11",
    type: "DISBURSEMENT_REPORT",
    name: "Wilmington Town Center OCIP Enrollment Registry",
    status: "PARSED",
    receivedAt: "Apr 25, 2026",
    sizeBytes: 312_000,
    uploadedBy: "Project owner",
  },
];

export const aiSuggestions: AISuggestion[] = [
  {
    id: "ai-1",
    auditId: "audit-1",
    category: "MISCLASSIFICATION",
    title: "Possible misclassification: Steel erector coded as 5403 Carpentry",
    description:
      "Insured mentioned an iron crew of three performing structural steel erection on the call. Current payroll groups these workers under 5403 Carpentry. NCCI Scopes Manual maps structural steel erection to class code 5040 Iron or Steel Erection (Frame Structures), not 5403 Carpentry.",
    impactEstimate: "Auditor to enter",
    impactDelta: 0,
    accepted: false,
    confidence: 92,
    confidenceLabel: "High",
    reasoning:
      "Source: call transcript at 14:32. Insured (operations manager) said: 'Yeah we had an iron crew of three out there doing the structural steel. They were on the project for about six weeks.'\n\nNCCI Scopes Manual maps structural steel erection to class code 5040 Iron or Steel Erection (Frame Structures), not 5403 Carpentry.\n\nEstimated payroll reclass: $87,400 from 5403 to 5040. Auditor to determine final premium impact based on payroll review and current rate tables.",
    manualRefs: [
      {
        manualType: "SCOPES",
        jurisdiction: "NCCI",
        section: "Class 5040",
        description: "Iron or steel erection, frame structures",
      },
    ],
    evidence: {
      text: "Yeah we had an iron crew of three out there doing the structural steel. They were on the project for about six weeks.",
      attribution: "Insured · call transcript at 14:32",
    },
    sources: [
      { id: "src-1a", kind: "TRANSCRIPT", name: "Call transcript", meta: "14:32", href: "/audit/audit-1/call#t=14:32" },
      { id: "src-1b", kind: "PAYROLL", name: "Payroll Q3 2025", href: "/audit/audit-1/workbench#documents" },
      { id: "src-1c", kind: "MANUAL", name: "NCCI Scopes Manual class 5040", href: "https://www.ncci.com/Articles/Pages/scopes-5040.aspx" },
    ],
    reclassNote: "Estimated payroll reclass: $87,400 from 5403 to 5040. Rate differential ~$5.50/$100 → ~$4,800 additional premium. You can accept the AI's estimate or modify it.",
    suggestedImpact: 4800,
    fromClassCode: "5403",
    toClassCode: "5040",
    reclassPayroll: 87400,
    notes: [
      {
        // Constructed as a local-time string with no timezone offset so it
        // parses back as local time consistently. Always shows "Today, 2:08 PM"
        // regardless of the viewer's locale.
        id: "note-1a",
        author: "Jane Doe",
        authoredAt: (() => {
          const d = new Date();
          const pad = (n: number) => String(n).padStart(2, "0");
          return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T14:08:00`;
        })(),
        body: "Flagged for senior auditor review. The 5403 vs 5040 distinction is borderline for crews that do both carpentry and steel erection. Want a second opinion before finalizing.",
      },
    ],
  },
  {
    id: "ai-2",
    auditId: "audit-1",
    category: "MISSING_EXPOSURE",
    title: "Uninsured roofing subcontractors",
    description:
      "Subcontractor ledger shows approximately $150,000 in roofing subcontractor payments with no corresponding certificates of insurance on file. Without proof of independent coverage, this payroll transfers to Acme's policy.",
    impactEstimate: "Auditor to enter",
    impactDelta: 0,
    accepted: false,
    confidence: 88,
    confidenceLabel: "High",
    reasoning:
      "Subcontractor ledger lists 8 roofing vendors. Only 3 have COIs on file. The remaining 5 represent ~$150,000 in payments. Per NCCI Basic Manual Rule 2-D, uninsured subcontractor payroll transfers to the named insured's exposure base.\n\nBuilders Mutual underwriting guidance (verbatim): \"Failure to provide a valid certificate of insurance results in the policyholder being responsible for paying premium on uninsured subcontractors… whether or not they have fewer than three employees.\"\n\nThe insured acknowledged on the call that smaller roofing contractors had not provided updated COIs.",
    manualRefs: [
      {
        manualType: "BASIC",
        jurisdiction: "NCCI",
        section: "Rule 2-D",
        description: "Subcontractor exposure must be included if uninsured",
      },
    ],
    evidence: {
      text: "We request COIs from the smaller roofing contractors but some haven't provided updated certificates. We're working on collecting those.",
      attribution: "Insured · call transcript at 18:14",
    },
    sources: [
      { id: "src-2a", kind: "TRANSCRIPT", name: "Call transcript", meta: "18:14", href: "/audit/audit-1/call#t=18:14" },
      { id: "src-2b", kind: "COI", name: "Subcontractor ledger", href: "/audit/audit-1/workbench#subs" },
      { id: "src-2c", kind: "MANUAL", name: "NCCI Basic Manual Rule 2-D", href: "https://www.ncci.com/Articles/Pages/basic-rule-2d.aspx" },
    ],
    reclassNote: "Five vendors representing ~$150,000 in payments. Roofing rate (5551) ~$3.60/$100 → ~$5,400 additional premium. You can modify after reviewing the ledger.",
    suggestedImpact: 5400,
    toClassCode: "5551",
  },
  {
    id: "ai-3",
    auditId: "audit-1",
    category: "ENDORSEMENT",
    title: "Recommend mid-term exposure review endorsement",
    description:
      "Given high audit volatility and recent expansion into roofing, consider endorsement requiring mid-term payroll review.",
    impactEstimate: "Auditor to enter",
    impactDelta: 0,
    accepted: false,
    confidence: 76,
    confidenceLabel: "Medium",
    reasoning:
      "Acme's projected payroll grew from $1.29M to $1.45M year over year, with the entire delta coming from a new roofing crew added in Q2. Audit-uplift volatility at this segment runs 18–22% historically.\n\nMid-term endorsement allows BM to re-survey payroll mid-policy rather than waiting for the audit, reducing surprise exposure and dispute risk.",
    manualRefs: [
      {
        manualType: "BASIC",
        jurisdiction: "NCCI",
        section: "Rule 3-D",
        description: "Mid-term endorsements for material changes in operations",
      },
    ],
    suggestedImpact: 600,
  },
  {
    id: "ai-4",
    auditId: "audit-1",
    category: "STATE_ALLOCATION",
    title: "Multi-state payroll segregation verified",
    description:
      "Payroll has been correctly segregated by state: NC ($1.05M), SC ($230k), VA ($170k). Allocations match state-specific class code requirements per NCCI Basic Manual.",
    impactEstimate: "Verified · $0",
    impactDelta: 0,
    accepted: false,
    confidence: 95,
    confidenceLabel: "High",
    reasoning:
      "Cross-checked 1099 + payroll registers against state allocations. All three jurisdictions reconcile within $250 (rounding). No reallocation required.",
    suggestedImpact: 0,
    manualRefs: [
      {
        manualType: "BASIC",
        jurisdiction: "NCCI",
        section: "Rule 4-C",
        description: "Multi-state operations require state-by-state payroll allocation",
      },
      {
        manualType: "STATE",
        jurisdiction: "NC",
        section: "NCCI NC Manual",
        description: "North Carolina payroll allocation rules",
      },
      {
        manualType: "STATE",
        jurisdiction: "SC",
        section: "NCCI SC Manual",
        description: "South Carolina state-specific allocation requirements",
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
    impactEstimate: "Auditor to enter",
    impactDelta: 0,
    accepted: false,
    confidence: 81,
    confidenceLabel: "High",
    reasoning:
      "Three FROI/SROI filings in the past 12 months describe injuries inconsistent with the 8810 clerical classification. Cause-of-injury codes (fall from height, vehicle accident, slip and fall in active jobsite) align with 5606 contractor executive supervisor.\n\nReclass affects ~$11,600 of payroll currently coded 8810. Rate differential ~$6.90/$100 → ~$800 additional premium. Auditor to confirm with claims adjuster before applying.",
    suggestedImpact: 800,
    fromClassCode: "8810",
    toClassCode: "5606",
    reclassPayroll: 11600,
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
      "Claims CLM-007 and CLM-008 show injuries during concrete pour operations (5213), but payroll indicates some employees are being coded as clerical (8810). Review job descriptions to ensure concrete-finishing crew is properly classified.",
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
    title: "Framing helpers classified as carpentry",
    description:
      "Payroll shows a crew of framing helpers being coded under 5403 (Carpentry NOC), but actual scope from job photos suggests residential framing (5645). Adjust split to reflect residential-vs-commercial mix.",
    impactEstimate: "+$4,200 est. additional premium",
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
        section: "Class 5645",
        description: "Carpentry — detached one or two family dwellings",
      },
    ],
  },
  {
    id: "ai-9",
    auditId: "audit-8",
    category: "MISCLASSIFICATION",
    title: "Iron erection vs. shop welding classification review",
    description:
      "Current classification splits payroll between 5040 (Iron or steel erection — frame structures) and 3724 (Millwright work, shop welding). Payroll patterns and time on site suggest a higher share of field erection than currently coded. Review crew assignments vs. class code splits.",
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
  // Summit Roofing field-notes findings (Pass E / Scene 3)
  {
    id: "ai-summit-1",
    auditId: "audit-4",
    category: "PAYROLL_DISCREPANCY",
    title: "Roofing crew size discrepancy: 8 observed on site, 5 on payroll",
    description:
      "Field auditor observed 8 Summit Roofing branded workers on the active roof during the 2026-04-15 site visit. Payroll record for the pay period 2026-04-01 to 2026-04-14 shows only 5 employees. Difference of 3 workers may indicate unreported labor or a payroll cycle artifact.",
    impactEstimate: "Auditor to enter",
    impactDelta: 0,
    accepted: false,
    confidence: 84,
    confidenceLabel: "High",
    reasoning:
      "Field notes from M. Reyes (2026-04-15) document 8 Summit-branded workers visible on the roof. Payroll roster pulled by site superintendent Carlos Mendoza shows 5 employees for the same period.\n\nThree possible explanations: (1) additional 3 are on different payroll cycle (request full audit-window roster to verify), (2) additional 3 are 1099 contractors not on W-2 payroll (request 1099 records), (3) additional 3 are unreported labor (audit finding). Recommended action: request full audit-window payroll roster + 1099 list before quantifying exposure.",
    manualRefs: [
      {
        manualType: "BASIC",
        jurisdiction: "NCCI",
        section: "Rule 2-G",
        description: "Audit reconciliation must compare observed crew to reported payroll",
      },
    ],
    evidence: {
      text: "Counted ~10 workers on roof at peak. 8 visibly wearing Summit Roofing branded gear. Payroll shows 5 employees for the period.",
      attribution: "M. Reyes · field notes 2026-04-15, p. 1-2",
    },
    sources: [
      { id: "src-summit-1a", kind: "DOCUMENT", name: "Field notes 2026-04-15", meta: "pages 1-2", href: "/audit/audit-4/workbench#field-notes" },
      { id: "src-summit-1b", kind: "PAYROLL", name: "Summit payroll roster", meta: "2026-04-01 to 2026-04-14", href: "/audit/audit-4/workbench#documents" },
    ],
    reclassNote: "Pending full payroll roster + 1099 records. AI does not propose dollar; auditor enters after cross-check.",
    suggestedImpact: 0,
  },
  {
    id: "ai-summit-2",
    auditId: "audit-4",
    category: "MISSING_EXPOSURE",
    title: "Undisclosed subcontractor: JR Sheet Metal LLC",
    description:
      "Field auditor observed 2 workers from JR Sheet Metal LLC performing parapet flashing on the active reroof. Site superintendent confirmed JR Sheet Metal is subcontracted. JR Sheet Metal is NOT listed on Summit's submitted subcontractor list and no COI is on file with the carrier.",
    impactEstimate: "Auditor to enter",
    impactDelta: 0,
    accepted: false,
    confidence: 91,
    confidenceLabel: "High",
    reasoning:
      "Field notes from M. Reyes (2026-04-15) document two workers in Summit hard hats but non-Summit high-vis gear performing parapet seam welding. Superintendent Carlos Mendoza verbally confirmed: 'That's JR Sheet Metal, subcontracted them just for this job.' Submitted subcontractor list (photographed) does NOT include JR Sheet Metal LLC. No COI on file.\n\nBuilders Mutual underwriting guidance (verbatim): \"Failure to provide a valid certificate of insurance results in the policyholder being responsible for paying premium on uninsured subcontractors… whether or not they have fewer than three employees.\"\n\nEstimated added exposure: 2 workers, ~6 weeks, class code 5538 Sheet Metal, payroll estimate ~$42,000. Rate $8/$100 → ~$3,360 additional premium. Recommended action: request executed subcontract agreement and COI naming Builders Mutual as additional insured.",
    manualRefs: [
      {
        manualType: "BASIC",
        jurisdiction: "NCCI",
        section: "Rule 2-D",
        description: "Subcontractor exposure must be included if uninsured",
      },
      {
        manualType: "SCOPES",
        jurisdiction: "NCCI",
        section: "Class 5538",
        description: "Sheet metal work — parapet flashing, gutters, downspouts",
      },
    ],
    evidence: {
      text: "That's JR Sheet Metal, they're handling the parapet flashing. Subcontracted them just for this job.",
      attribution: "Carlos Mendoza, site superintendent · field notes 2026-04-15, p. 2",
    },
    sources: [
      { id: "src-summit-2a", kind: "DOCUMENT", name: "Field notes 2026-04-15", meta: "pages 2, 4", href: "/audit/audit-4/workbench#field-notes" },
      { id: "src-summit-2b", kind: "COI", name: "Summit subcontractor list", href: "/audit/audit-4/workbench#subs" },
      { id: "src-summit-2c", kind: "MANUAL", name: "NCCI Scopes Manual class 5538", href: "https://www.ncci.com/Articles/Pages/scopes-5538.aspx" },
    ],
    reclassNote: "Estimated payroll exposure: $42,000 (2 workers × 6 weeks). Rate 5538 Sheet Metal $8/$100 → ~$3,360 additional premium. You can accept the AI's estimate or modify it.",
    suggestedImpact: 3360,
  },
  // Mountain View Contractors — OCIP wrap-up exclusion (Pass F / Scene 7)
  {
    id: "ai-mv-1",
    auditId: "audit-11",
    category: "WRAP_UP_EXCLUSION",
    title: "Subcontractor JR Sheet Metal LLC enrolled in OCIP, exclude from exposure",
    description:
      "JR Sheet Metal LLC, working on the Mountain View Contractors retail buildout, is enrolled in the project OCIP (Owner Controlled Insurance Program). OCIP-enrolled subs are excluded from this carrier's exposure calculation per OCIP project agreement.",
    impactEstimate: "Pending auditor review",
    impactDelta: 0,
    accepted: false,
    confidence: 96,
    confidenceLabel: "High",
    reasoning:
      "Mountain View Contractors policy is tagged as part of OCIP project 'Wilmington Town Center Phase 3'. Project OCIP enrollment registry confirms JR Sheet Metal LLC as enrolled subcontractor effective 2025-09-01.\n\nWorkers' comp exposure for OCIP-enrolled subcontractors is covered under the OCIP master policy and excluded from individual carrier policies per OCIP agreement section 4.2.B. Affected period: approximately 18 weeks of JR Sheet Metal payroll on this project.\n\nThis is a reduction-direction finding: the AI is identifying exposure that should NOT be added to Builders Mutual's policy, not exposure to capture. Auditor to determine final premium adjustment (typically a reduction) based on payroll review.",
    manualRefs: [
      {
        manualType: "BASIC",
        jurisdiction: "NCCI",
        section: "Rule 2-E",
        description: "Wrap-up exclusion: payroll covered under OCIP/CCIP is excluded from individual carrier exposure",
      },
    ],
    evidence: {
      text: "JR Sheet Metal LLC enrolled in OCIP 'Wilmington Town Center Phase 3' effective 2025-09-01.",
      attribution: "OCIP project enrollment registry · section 4.2.B",
    },
    sources: [
      { id: "src-mv-1a", kind: "DOCUMENT", name: "OCIP enrollment registry", meta: "2025-09-01", href: "/audit/audit-11/workbench#documents" },
      { id: "src-mv-1b", kind: "MANUAL", name: "OCIP agreement § 4.2.B", href: "/audit/audit-11/workbench#ocip-agreement" },
    ],
    reclassNote: "Reduction-direction finding. Auditor enters the negative premium adjustment after reviewing the affected JR Sheet Metal payroll.",
    suggestedImpact: 0,
  },
  // Pass P — three additional OCIP exclusion findings on Mountain View, sourced
  // from sub-agent research across IRMI, NCCI, and wrap-up endorsement language.
  {
    id: "ai-mv-2",
    auditId: "audit-11",
    category: "WRAP_UP_EXCLUSION",
    title: "Reclassify three project-coded clerical staff out of OCIP payroll",
    description:
      "Three administrative employees (project coordinator, AP clerk, document control) are charged 100% to OCIP project code 5403 with no documented site visits in timecards. NCCI standard exception class 8810 (Clerical) cannot be combined with construction codes and is excluded from wrap-up coverage.",
    impactEstimate: "+$4,180 est. additional premium (move to GL policy at 8810 rate)",
    impactDelta: 4180,
    accepted: false,
    confidence: 92,
    confidenceLabel: "High",
    reasoning:
      "Standard exception classes (NCCI Rule 1-D-3) are non-wrap-eligible — they cannot be assigned to a construction class even when payroll is project-tagged. The Wilmington Town Center OCIP enrollment form (Section 4) limits covered payroll to employees with 'physical presence and labor performed at the designated jobsite'.\n\nPayroll review: $186,000 in 8810 payroll currently charged to 5403. Differential between the construction rate and the clerical rate is ~$2.24 per $100 of payroll. Adjustment of approximately $4,180 needs to be backed out of OCIP and added to Mountain View's GL workers' comp policy at the clerical rate.",
    manualRefs: [
      {
        manualType: "BASIC",
        jurisdiction: "NCCI",
        section: "Rule 1-D-3",
        description: "Standard Exception Classifications — clerical and outside sales cannot be combined with construction codes",
      },
      {
        manualType: "STATE",
        jurisdiction: "NC",
        section: "WC 00 03 02",
        description: "Designated Workplaces Exclusion Endorsement — removes coverage at OCIP project sites for standard exception classes",
      },
    ],
    evidence: {
      text: "Project coordinator, AP clerk, and document control staff coded 5403 on OCIP timesheets; no site-visit entries in Q3-Q4 timecards.",
      attribution: "Mountain View payroll register · timecard audit",
    },
    sources: [
      { id: "src-mv-2a", kind: "PAYROLL", name: "Payroll register Q3-Q4 2025", href: "/audit/audit-11/workbench#payroll" },
      { id: "src-mv-2b", kind: "MANUAL", name: "NCCI Basic Manual Rule 1-D-3", href: "https://www.ncci.com/Articles/Pages/UW_basic-manual.aspx" },
    ],
    suggestedImpact: 4180,
  },
  {
    id: "ai-mv-3",
    auditId: "audit-11",
    category: "WRAP_UP_EXCLUSION",
    title: "Remove hauling subcontractor payroll improperly enrolled in wrap-up",
    description:
      "Coastal Aggregate Transport invoiced $312K for material delivery (sand, rebar, ready-mix haul) and was enrolled in the OCIP, but their drivers never performed labor at the jobsite. NCCI carves out drivers/haulers who only transport materials to/from the site.",
    impactEstimate: "-$6,750 reduction (credit back OCIP-charged portion)",
    impactDelta: -6750,
    accepted: false,
    confidence: 89,
    confidenceLabel: "High",
    reasoning:
      "Trucking/hauling falls under class code 7219 (Trucking NOC) and is a standard exception — explicitly excluded from wrap-up coverage per IRMI guidance and the Wilmington OCIP Manual Section 3.2 ('Excluded Parties'). Coastal Aggregate Transport drivers transport materials from supplier yards to the jobsite but do not perform any on-site labor.\n\nMountain View's policy was charged a portion of this payroll as if it were on-site exposure. Audit removes the OCIP-charged premium, resulting in a ~$6,750 credit back to the policy.",
    manualRefs: [
      {
        manualType: "BASIC",
        jurisdiction: "NCCI",
        section: "Rule 2-G",
        description: "Standard Exceptions — trucking/hauling employees who only transport to/from the site",
      },
    ],
    evidence: {
      text: "Coastal Aggregate Transport invoices Q3-Q4 show 100% material delivery, zero on-site labor hours. OCIP enrollment certificate issued in error per IRMI 'Excluded Parties in Wrap-Up Programs' guidance.",
      attribution: "Coastal Aggregate Transport invoices · IRMI exclusion criteria",
    },
    sources: [
      { id: "src-mv-3a", kind: "DOCUMENT", name: "Coastal Aggregate Transport invoices", href: "/audit/audit-11/workbench#documents" },
      { id: "src-mv-3b", kind: "MANUAL", name: "IRMI — Excluded Parties in Wrap-Up Programs", href: "https://www.irmi.com/articles/expert-commentary/excluded-parties-in-wrap-up-insurance-programs" },
    ],
    reclassNote: "Reduction-direction finding. OCIP-charged premium for hauling exposure is credited back to the policy.",
    suggestedImpact: -6750,
  },
  {
    id: "ai-mv-4",
    auditId: "audit-11",
    category: "WRAP_UP_EXCLUSION",
    title: "Back out tier-2 sub payroll never enrolled in Wilmington OCIP",
    description:
      "Piedmont Welding (hired by Mountain View's steel sub J&K Erectors as a tier-2 subcontractor) performed 6 weeks of on-site welding but has no OCIP enrollment certificate on file. Their $94,200 payroll was charged to project code as if covered.",
    impactEstimate: "+$2,950 est. additional premium (back out of OCIP, owed to GL)",
    impactDelta: 2950,
    accepted: false,
    confidence: 94,
    confidenceLabel: "High",
    reasoning:
      "Per the Wilmington Town Center OCIP enrollment requirements (Article 7), only contractors with executed enrollment forms and issued certificates qualify for wrap coverage. Unenrolled tier-2 subs default to the upstream GC's general liability and workers' comp policy.\n\nPiedmont Welding was retained by J&K Erectors (tier-1 sub) without going through the OCIP enrollment process. Mountain View Contractors is the GC; its Builders Mutual policy picks up the unenrolled exposure. Adjustment of approximately $2,950 in additional premium owed.",
    manualRefs: [
      {
        manualType: "BASIC",
        jurisdiction: "NCCI",
        section: "Rule 2-E-1",
        description: "Subcontractors — uninsured/unenrolled subs default to the upstream contractor's policy",
      },
      {
        manualType: "STATE",
        jurisdiction: "NC",
        section: "ISO CG 21 54",
        description: "Exclusion — Designated Operations Covered by a Consolidated Insurance Program (reciprocal logic on the WC side)",
      },
    ],
    evidence: {
      text: "Piedmont Welding invoiced J&K Erectors for 6 weeks of on-site welding (Sep-Oct 2025). No OCIP enrollment certificate filed in the project registry.",
      attribution: "J&K Erectors subcontractor ledger · OCIP enrollment registry",
    },
    sources: [
      { id: "src-mv-4a", kind: "COI", name: "OCIP enrollment registry (Piedmont Welding missing)", href: "/audit/audit-11/workbench#documents" },
      { id: "src-mv-4b", kind: "MANUAL", name: "NCCI Basic Manual Rule 2-E-1", href: "https://www.ncci.com/Articles/Pages/UW_basic-manual.aspx" },
    ],
    suggestedImpact: 2950,
  },
];

export const quotes: Quote[] = [
  {
    id: "quote-1",
    prospectName: "BrightBuild Renovations, LLC",
    state: "NC",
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
    prospectName: "Ridgeline Mechanical Insulation",
    state: "NC",
    industry: "Insulation Contracting",
    estimatedPayroll: 850000,
    manualClassCodes: ["5479"],
    suggestedClassCodes: [
      {
        code: "5538",
        description: "Sheet metal work — HVAC duct installation",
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
      "Insulation contractors with cross-trade HVAC scope average +7% audit uplift.",
      "Similar accounts have shown class code refinement during audits.",
      "Payroll distribution suggests sheet metal work alongside insulation, supporting an added class code.",
    ],
  },
  {
    id: "quote-3",
    prospectName: "North Bay Demolition Services",
    state: "NC",
    industry: "Demolition",
    estimatedPayroll: 420000,
    manualClassCodes: ["5403"],
    suggestedClassCodes: [
      {
        code: "5213",
        description: "Concrete or cement work — including demolition",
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
      "Demolition contractors with stable crews show low audit volatility.",
      "Clear separation between field crews and office staff reduces classification risk.",
      "Established business with consistent operations across CA projects.",
    ],
  },
];

export const analyticsData: AnalyticsData = {
  upliftByIndustry: [
    {
      id: "ind-1",
      label: "Roofing & Specialty Trades",
      avgAuditUpliftPercent: 14.8,
      avgDisputeRatePercent: 9.6,
    },
    {
      id: "ind-2",
      label: "General Contracting",
      avgAuditUpliftPercent: 11.4,
      avgDisputeRatePercent: 7.2,
    },
    {
      id: "ind-3",
      label: "Mechanical (HVAC / Plumbing / Electrical)",
      avgAuditUpliftPercent: 8.3,
      avgDisputeRatePercent: 5.0,
    },
    {
      id: "ind-4",
      label: "Residential Remodeling",
      avgAuditUpliftPercent: 6.1,
      avgDisputeRatePercent: 4.3,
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
    state: "NC",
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
    state: "NC",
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
    state: "NC",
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
    state: "SC",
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
    state: "NC",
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
    state: "NC",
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
    state: "NC",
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
    state: "NC",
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
    state: "NC",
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
