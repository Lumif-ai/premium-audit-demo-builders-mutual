
# Functional Requirements (Per Route)

---

## `/login`

- Simple screen:
  - **Email** and **password** inputs (no validation needed).
  - “Sign In” button &rarr; navigates to `/dashboard`.

---

## `/dashboard`

- Use **audits** and **policies** to show:

### KPI Cards
- **Policies in audit window:** `audits.length`
- **Avg cycle time:** *hard-code e.g. 18 days*
- **Additional premium identified:** *hard-code e.g. $3.2M*
- **% audits using payroll integrations:** *hard-code e.g. 47%*

### Connected Systems Strip
- Static cards:<br>
  `CorePAS`, `ADP`, `Gusto`, `Teams`

### Table of Audits (joined with policies)
- Columns: **Policy name**, **writtenPremium**, **audit type**, **dueDate**, **volatility badge**
- Row click &rarr; navigates to `/audit/:id`

---

## `/audit/:id` (Policy Audit Overview)

- Find **audit by id** + related **policy**.
- Display:
  - **Policy summary card:** name, policyNumber, premium, class codes, broker
  - **Audit info:** type, status, assignedAuditor, predictedChangePercent, volatility
  - **Timeline UI:** from `audit.steps`
- **Buttons:**
  - “Open Audit Workbench” &rarr; `/audit/:id/workbench`
  - “View Call Summary” &rarr; `/audit/:id/call`

---

## `/audit/:id/workbench` (Auditor Workbench)

- Get **audit**, **policy**, **documents**, **aiSuggestions** for that audit.

### Layout

- **Left panel:** policy summary + static “Prior audit” card.
- **Center:**
  - **Tabs:** Documents, Payroll, Subcontractors
    - Under Documents: map documents for this auditId
    - Clicking a document: show static preview text area
- **Right:**
  - Map **aiSuggestions** for this auditId.
  - Each suggestion displays:
    - Title
    - Category
    - Description
    - impactEstimate
    - **Buttons:** [Accept] [Dismiss]
    - *On Accept:* set `accepted` in React component state, visually mark
  - **Compute “Proposed audit result”:**
    ```
    originalPremium = policy.writtenPremium
    delta = sum(impactDelta for accepted suggestions)
    proposedPremium = originalPremium + delta
    ```
    - Show proposedPremium in a card

---

## `/audit/:id/call` (Call Summary)

- Static content, but scoped to audit:
  - **Header:** policy name, date/time
  - **Left:** bullet “Key highlights”; short transcript with highlighted spans
  - **Right:** “Insights from call” – 2–3 cards reflecting same ideas as aiSuggestions
  - **Button:** “Open in Workbench” &rarr; `/audit/:id/workbench`

---

## `/underwriting/quote/:id` (Underwriting Quote View)

- Use **quotes** mock array.

### Left

- Quote details:
  - prospectName, state, industry, estimatedPayroll, manualClassCodes

### Right

- “Audit Intelligence” box:
  - List `suggestedClassCodes` with confidence (render as bars)
  - Predicted audit change range (e.g., “+8–15%”)
  - Volatility pill
  - **Toggle “Show reasoning”:**
    - When ON, show bullet list from `reasoning` array

---

## `/analytics` (Portfolio Analytics)

- Use **analyticsData**
- Render:
  - **Section:** “Average audit uplift by industry” → bar chart based on `upliftByIndustry`
  - **Section:** “Average audit uplift by broker” → bar chart
  - **Table:** “Top segments for premium recovery” → from `topRecoverySegments`
- Charts can be implemented as:
  - Simple div-based bar charts (flex with width proportional to value)  
  **OR**
  - Lightweight chart library (e.g., Recharts) – *not required but nice*

---

## Styling & UX

- Use a **modern SaaS look:**
  - Cards with slight shadow and rounded corners

- **Color-coded badges:**
  - Volatility
    - LOW &rarr; Green
    - MEDIUM &rarr; Amber
    - HIGH &rarr; Red

- **Reusable components recommended:**
  - `KpiCard`
  - `Badge`
  - `AuditTimeline`
  - `Tabs`
  - `SuggestionCard`
  - `QuoteInsightCard`

---

## Demo Script (Story the UI Should Support)

1. **Dashboard**: Show overall pipeline + integrations.
2. **Audit Overview**: Click into *Acme Construction* audit; walk through the timeline.
3. **Workbench**: Show auditor view, accept a suggestion, watch proposed premium change.
4. **Call Summary**: Show how the virtual call feeds insights.
5. **Underwriting Quote**: Show how a new quote gets class code suggestions & audit risk.
6. **Analytics**: Close with portfolio view (*industries/brokers/segments* with high recovery).
