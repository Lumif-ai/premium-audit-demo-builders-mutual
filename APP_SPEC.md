# App Spec – Virtual WC Premium Audit Orchestration (Demo Frontend, v3)

## Purpose

Build a **demo-only front-end app** (React + TypeScript) that matches your Figma prototype and tells this story:

- Virtual workers’ comp premium audits are orchestrated end-to-end.
- Auditors have an AI co-pilot to:
  - Identify misclassification and missing exposures.
  - Segregate **multi-state payroll exposures** correctly.
  - Reference the **NCCI Basic Manual**, **Scopes Manual**, and **state-specific manuals** when making recommendations.
  - Use **past claims information** (FROI/SROI) to detect **class code and exposure discrepancies**.
- Underwriters see analytics powered by audit + claims data (class code suggestions, predicted audit change, audit volatility).

**No real backend, no real AI, no real integrations.**  
All data is mock/static, all “AI”, manual references, and claims logic are pre-scripted.

---

## Tech Stack

- React + TypeScript  
- Routing: React Router or Next.js  
- Styling: TailwindCSS (recommended) or CSS Modules  
- Build: Vite + React + TS _or_ Next.js

Cursor: follow the interfaces, mock data, and routes defined here.

---

## Routes / Pages

- `/login` – Login screen (optional; can auto-forward to `/dashboard`)
- `/dashboard` – Audit Pipeline Dashboard
- `/audit/:id` – Policy Audit Overview
- `/audit/:id/workbench` – Auditor Workbench (AI co-pilot)
- `/audit/:id/call` – Call Summary
- `/underwriting/quote/:id` – Underwriting Quote View
- `/analytics` – Portfolio Analytics

---

## Layout

Create a base layout `AppLayout`:

- **Top nav bar**
  - Product name/logo (e.g., “AuditIQ”)
  - Right: user avatar + name (“Jane Doe – Audit Manager”)

- **Left sidebar**
  - Dashboard
  - Audit Queue (can reuse `/dashboard`)
  - Analytics

All main pages use `AppLayout`, except `/login`.

---

## TypeScript Data Model

Create `src/types.ts`:

```ts
export type AuditType = "VIRTUAL" | "SELF_SERVICE" | "FIELD";

export type AuditStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";

export type Volatility = "LOW" | "MEDIUM" | "HIGH";

export interface StateExposure {
  state: string;           // e.g. "CA"
  classCode: string;       // e.g. "5606"
  description: string;     // short description of exposure
  payroll: number;         // payroll amount in that state for that class
}

export interface Policy {
  id: string;
  name: string;
  policyNumber: string;
  effectiveFrom: string; // ISO date
  effectiveTo: string;   // ISO date
  writtenPremium: number;
  classCodes: string[];
  broker: string;
  industry: string;
  primaryState: string;       // e.g. "CA"
  additionalStates?: string[]; // e.g. ["NV", "OR"]
}

export interface AuditStep {
  id: string;
  label: string;
  icon: string; // map to icon in UI if needed
  timestamp: string;
  status: "PENDING" | "DONE";
}

export interface Audit {
  id: string;
  policyId: string;
  type: AuditType;
  status: AuditStatus;
  triggeredAt: string;
  dueDate: string;
  assignedAuditor: string;
  predictedChangePercent: number; // e.g. 12
  volatility: Volatility;
  steps: AuditStep[];
  // For demo, this is where we show multi-state segregation results
  stateExposures?: StateExposure[];
}

export type DocumentType = "PAYROLL" | "TAX" | "SUBS" | "COI";

export interface Document {
  id: string;
  auditId: string;
  type: DocumentType;
  name: string;
  status: "MISSING" | "RECEIVED" | "PARSED";
}

export type AISuggestionCategory =
  | "MISCLASSIFICATION"
  | "MISSING_EXPOSURE"
  | "ENDORSEMENT"
  | "STATE_ALLOCATION"
  | "CLAIMS_MISMATCH";

export type ManualType = "BASIC" | "SCOPES" | "STATE";

export interface ManualReference {
  manualType: ManualType;   // BASIC, SCOPES, or STATE
  jurisdiction: string;     // e.g. "NCCI", "CA", "NY"
  section: string;          // e.g. "Rule 3-A", "Class 5606"
  description: string;      // Plain-language summary used in UI
}

export interface AISuggestion {
  id: string;
  auditId: string;
  category: AISuggestionCategory;
  title: string;
  description: string;
  impactEstimate: string; // human-readable e.g. "+$4,500 est. premium"
  impactDelta: number;    // numeric delta to add to premium
  accepted: boolean;
  manualRefs?: ManualReference[]; // what manual/sections this suggestion cites
  claimIdsReferenced?: string[];  // Ids of claims used as evidence
}

export type ClaimSource = "FROI" | "SROI" | "INTERNAL";

export type ClaimSeverity = "MEDICAL_ONLY" | "LOST_TIME" | "PERM_PARTIAL" | "PERM_TOTAL";

export interface Claim {
  id: string;
  policyId: string;
  employeeId?: string;   // optional for demo
  state: string;         // state where injury occurred
  classCodeAtInjury: string;
  jobTitle: string;
  description: string;   // short free-text description (from FROI/SROI)
  dateOfInjury: string;  // ISO date
  natureOfInjury: string; // e.g. "Shoulder strain"
  causeOfInjury: string;  // e.g. "Lifting heavy boxes"
  partOfBody: string;     // e.g. "Lower back"
  source: ClaimSource;
  claimNumber: string;
  severity: ClaimSeverity;
}

export interface SuggestedClassCode {
  code: string;
  description: string;
  confidence: number; // 0–1
}

export interface Quote {
  id: string;
  prospectName: string;
  state: string;
  industry: string;
  estimatedPayroll: number;
  manualClassCodes: string[];
  suggestedClassCodes: SuggestedClassCode[];
  predictedAuditChangePercentRange: [number, number];
  volatility: Volatility;
  reasoning: string[];
}

export interface AnalyticsSegment {
  id: string;
  label: string;
  avgAuditUpliftPercent: number;
  avgDisputeRatePercent: number;
}

export interface AnalyticsData {
  upliftByIndustry: AnalyticsSegment[];
  upliftByBroker: AnalyticsSegment[];
  topRecoverySegments: AnalyticsSegment[];
}
