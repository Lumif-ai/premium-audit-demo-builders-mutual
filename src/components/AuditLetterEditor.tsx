import { useMemo, useState } from "react";
import type { AuditType } from "../types";
import { asset } from "../utils/asset";

// ---------------------------------------------------------------------------
// Pass M.2 — Single-column WYSIWYG audit notification letter
//
// Replaces the prior two-pane (editor on left / preview on right) layout.
// The letter renders as a single document. Editable sections are inline
// textareas styled to blend with the letter typography but with subtle
// hover/focus affordances. Fixed sections (letterhead, date, address block,
// RE line, salutation) render the merge fields as either {{CHIPS}} (template
// mode) or substituted values (personalized mode).
// ---------------------------------------------------------------------------

export interface EditableLetterBody {
  // Email cover — shown when Email channel is on. Subject + body only;
  // when the formal PDF is NOT attached, the records list (shared with PDF)
  // is automatically appended below the cover in the email preview.
  emailSubject: string;
  emailBody: string;

  // Formal letter (PDF) content — used when Letter PDF channel is on.
  // Same `records` array also drives the email's appended list when no PDF.
  intro: string;
  records: string[];
  deadline: string;
  signoff: string;
}

export interface LetterContext {
  insuredName: string;
  streetAddress?: string;
  cityStateZip?: string;
  policyNumber: string;
  effectiveFrom: string;
  effectiveTo: string;
  auditType: AuditType;
  auditorName: string;
  deadlineDate: string;
  classCode: string;
}

interface AuditLetterEditorProps {
  body: EditableLetterBody;
  onBodyChange: (next: EditableLetterBody) => void;
  context: LetterContext;
  mode: "template" | "personalized";
  // Channel state — controls which sections render. At least one must be true
  // for a meaningful preview (modals enforce this for the Send action).
  emailChecked: boolean;
  letterChecked: boolean;
  disabled?: boolean;
}

// --- Default copy ---------------------------------------------------------
//
// Pass X — every default field below is now a function of the audit type so
// the letter reads correctly for Virtual / Field / Self-service. The auditor
// can still edit any field; these are smarter defaults that update live when
// the type changes in the modal.

const INTRO_BY_TYPE: Record<AuditType, string> = {
  VIRTUAL: `This letter notifies you that a routine premium audit of the policy referenced above is now scheduled as a virtual review. An auditor will reach out within the next 5 business days to schedule a brief call. The audit reconciles reported payroll and classifications against actual exposures during the policy term and is a standard step before renewal.`,
  FIELD: `This letter notifies you that a routine premium audit of the policy referenced above is now scheduled as an on-site field visit. An auditor will contact you within the next 5 business days to coordinate a visit window. Please have the records listed below available at the site on the visit date. The audit reconciles reported payroll and classifications against actual exposures during the policy term and is a standard step before renewal.`,
  SELF_SERVICE: `This letter notifies you that a routine premium audit of the policy referenced above will be completed by mail-in records review — no call or site visit is required. Reply to this notice with the records listed below attached, and the Premium Audit Department will close the audit from there. The audit reconciles reported payroll and classifications against actual exposures during the policy term and is a standard step before renewal.`,
};

// Common records expected on every audit.
const RECORDS_COMMON = [
  "Payroll records covering the audit window ({{EFFECTIVE_FROM}} through {{EFFECTIVE_TO}})",
  "IRS Form 941 quarterly returns for each quarter of the audit window",
  "Subcontractor list with W-9s and certificates of insurance (COIs)",
];

const DEADLINE_BY_TYPE: Record<AuditType, string> = {
  VIRTUAL: `Submission deadline: {{DEADLINE_DATE}} — please have records ready at least 3 business days before your scheduled audit call. Reply to this notice with the records attached, or send them separately to audits@bmico.com.`,
  FIELD: `Submission deadline: {{DEADLINE_DATE}} — please have records on hand at the site at least 5 days before the scheduled field visit. Pre-visit submissions may be sent to audits@bmico.com.`,
  SELF_SERVICE: `Submission deadline: {{DEADLINE_DATE}} (30 days from this notice). Reply to this notice with all records attached, or send them in a separate email to audits@bmico.com. No call or site visit is required.`,
};

const DEFAULT_SIGNOFF = `Best,
{{AUDITOR_NAME}}
Premium Audit Department · Builders Mutual Insurance Company`;

const EMAIL_SUBJECT_BY_TYPE: Record<AuditType, string> = {
  VIRTUAL: `Premium audit notification — virtual review — Policy {{POLICY_NUMBER}}`,
  FIELD: `Premium audit notification — on-site visit — Policy {{POLICY_NUMBER}}`,
  SELF_SERVICE: `Premium audit notification — mail-in records review — Policy {{POLICY_NUMBER}}`,
};

const EMAIL_BODY_BY_TYPE: Record<AuditType, string> = {
  VIRTUAL: `Hello,

Your premium audit for policy {{POLICY_NUMBER}} will be conducted as a virtual review. An auditor will reach out within 5 business days to schedule a 30-minute call. Please find the formal notification letter attached — the required records and submission deadline are listed there. Reply to this email with any questions.

— {{AUDITOR_NAME}}
Premium Audit Department · Builders Mutual Insurance Company`,
  FIELD: `Hello,

Your premium audit for policy {{POLICY_NUMBER}} will be conducted as an on-site field visit. An auditor will contact you within 5 business days to coordinate a visit window. Please find the formal notification letter attached — the required records and submission deadline are listed there. Reply to this email with any questions.

— {{AUDITOR_NAME}}
Premium Audit Department · Builders Mutual Insurance Company`,
  SELF_SERVICE: `Hello,

Your premium audit for policy {{POLICY_NUMBER}} can be completed by mail-in records review — no call or site visit is required. Please find the formal notification letter attached with the records list. Reply to this email with the records attached, and the Premium Audit Department will close the audit from there.

— {{AUDITOR_NAME}}
Premium Audit Department · Builders Mutual Insurance Company`,
};

function recordsFor(auditType: AuditType): string[] {
  const records = [...RECORDS_COMMON];
  if (auditType === "FIELD") {
    records.push("Job descriptions or duty summaries for each field employee");
    records.push("Confirmation of two available site-visit windows in the next 30 days");
  } else if (auditType === "VIRTUAL") {
    records.push("Job descriptions or duty summaries for each field employee");
  } else {
    // SELF_SERVICE — keep the list short and self-completable.
    records.push("Brief description of any new operations started during the policy term");
  }
  return records;
}

export function buildDefaultLetterBody(auditType: AuditType): EditableLetterBody {
  return {
    emailSubject: EMAIL_SUBJECT_BY_TYPE[auditType],
    emailBody: EMAIL_BODY_BY_TYPE[auditType],
    intro: INTRO_BY_TYPE[auditType],
    records: recordsFor(auditType),
    deadline: DEADLINE_BY_TYPE[auditType],
    signoff: DEFAULT_SIGNOFF,
  };
}

// --- Merge field helpers --------------------------------------------------

function formatHumanDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

function auditTypeLabel(t: AuditType): string {
  if (t === "FIELD") return "Field (in-person)";
  if (t === "SELF_SERVICE") return "Mail-in records review";
  return "Virtual (remote)";
}

function buildMergeValues(context: LetterContext): Record<string, string> {
  return {
    INSURED_NAME: context.insuredName,
    STREET_ADDRESS: context.streetAddress ?? "[Insured street address]",
    CITY_STATE_ZIP: context.cityStateZip ?? "[City, State ZIP]",
    POLICY_NUMBER: context.policyNumber,
    EFFECTIVE_FROM: context.effectiveFrom,
    EFFECTIVE_TO: context.effectiveTo,
    AUDIT_TYPE_LABEL: auditTypeLabel(context.auditType),
    AUDITOR_NAME: context.auditorName,
    DEADLINE_DATE: context.deadlineDate,
    CLASS_CODE: context.classCode,
    LETTER_DATE: formatHumanDate(new Date().toISOString()),
  };
}

const MERGE_FIELD_RE = /(\{\{[A-Z_]+\}\})/g;
const MERGE_FIELD_NAME_RE = /^\{\{([A-Z_]+)\}\}$/;

function renderWithMergeFields(
  text: string,
  mode: "template" | "personalized",
  values: Record<string, string>,
): React.ReactNode[] {
  const parts = text.split(MERGE_FIELD_RE);
  return parts.map((part, i) => {
    const match = part.match(MERGE_FIELD_NAME_RE);
    if (!match) return <span key={i}>{part}</span>;
    const key = match[1];
    if (mode === "personalized" && values[key]) {
      return (
        <strong key={i} className="text-text-primary">
          {values[key]}
        </strong>
      );
    }
    return <MergeChip key={i}>{key}</MergeChip>;
  });
}

function MergeChip({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center bg-primary/10 text-primary text-[11px] font-mono font-medium rounded px-1.5 py-0.5 mx-0.5 align-baseline">
      {`{{${children}}}`}
    </span>
  );
}

// --- Editor ---------------------------------------------------------------

export default function AuditLetterEditor({
  body,
  onBodyChange,
  context,
  mode,
  emailChecked,
  letterChecked,
  disabled,
}: AuditLetterEditorProps) {
  const values = useMemo(() => buildMergeValues(context), [context]);
  // Preview tab — independent from channel checkboxes. Both tabs always
  // clickable so the auditor can compare what *would* be sent on each channel,
  // even if they've toggled it off below.
  const [activeTab, setActiveTab] = useState<"email" | "pdf">("email");

  const updateField = <K extends keyof EditableLetterBody>(key: K, value: EditableLetterBody[K]) => {
    onBodyChange({ ...body, [key]: value });
  };

  const updateRecord = (idx: number, value: string) => {
    updateField("records", body.records.map((r, i) => (i === idx ? value : r)));
  };
  const removeRecord = (idx: number) => {
    updateField("records", body.records.filter((_, i) => i !== idx));
  };
  const addRecord = () => {
    updateField("records", [...body.records, ""]);
  };

  const recordsList = (
    <div className="space-y-1 mb-3">
      {body.records.map((record, idx) => (
        <div key={idx} className="flex items-start gap-2 group">
          <span className="text-text-label pt-1 leading-relaxed" aria-hidden="true">•</span>
          <InlineRecordInput
            value={record}
            onChange={(v) => updateRecord(idx, v)}
            disabled={disabled}
          />
          <button
            type="button"
            onClick={() => removeRecord(idx)}
            disabled={disabled}
            aria-label={`Remove record ${idx + 1}`}
            className="flex-shrink-0 text-text-label opacity-0 group-hover:opacity-100 hover:text-primary p-1 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M1 7h22m-9 0V5a2 2 0 00-2-2h-0a2 2 0 00-2 2v2" />
            </svg>
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={addRecord}
        disabled={disabled}
        className="ml-5 text-[11px] text-primary hover:underline font-medium font-sans disabled:opacity-40 disabled:cursor-not-allowed"
      >
        + Add record
      </button>
    </div>
  );

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
      {/* Editor chrome / mode indicator */}
      <div className="bg-gray-50 border-b border-gray-200 px-4 py-2 flex items-center justify-between gap-3">
        <span className="text-[11px] text-text-label uppercase tracking-wider">
          Audit notification — preview
        </span>
        <span className="text-[10px] text-text-label flex items-center gap-2">
          {mode === "template" ? (
            <>
              <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block" />
              Editing template · merge fields fill at send
            </>
          ) : (
            <>
              <span className="w-1.5 h-1.5 rounded-full bg-accent-success inline-block" />
              Personalized for {context.insuredName || "this insured"}
            </>
          )}
        </span>
      </div>

      {/* Tab header — two equal columns, click to switch preview */}
      <div className="grid grid-cols-2 border-b border-gray-200">
        <TabHeader
          active={activeTab === "email"}
          enabled={emailChecked}
          onClick={() => setActiveTab("email")}
          icon={
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          }
          label="Email"
        />
        <TabHeader
          active={activeTab === "pdf"}
          enabled={letterChecked}
          onClick={() => setActiveTab("pdf")}
          icon={
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          }
          label="PDF letter"
        />
      </div>

      {/* Scrollable preview area — shows only the active tab's content */}
      <div className="max-h-[60vh] overflow-y-auto">
        {/* ═════════════════ EMAIL COVER (active tab) ═════════════════ */}
        {activeTab === "email" && (
          <section className="px-6 py-5" aria-label="Email preview">
            {!emailChecked && (
              <div className="bg-accent-warning/10 border border-accent-warning/30 rounded px-3 py-2 text-[11px] text-text-secondary mb-3 font-sans">
                Email channel is off. This preview is informational — toggle "Email" below to include it in the send.
              </div>
            )}
            <div className="flex items-center justify-end mb-3">
              {letterChecked && (
                <span className="text-[10px] text-text-label italic font-sans">
                  short cover · formal letter attached as PDF
                </span>
              )}
              {!letterChecked && (
                <span className="text-[10px] text-accent-warning italic font-sans">
                  email only · records list included inline below
                </span>
              )}
            </div>

            {/* Subject line — editable input that looks like email subject */}
            <div className="mb-3 flex items-baseline gap-2 border-b border-gray-100 pb-2 font-sans">
              <span className="text-[11px] text-text-label uppercase tracking-wider flex-shrink-0">Subject</span>
              <input
                type="text"
                value={body.emailSubject}
                onChange={(e) => updateField("emailSubject", e.target.value)}
                disabled={disabled}
                aria-label="Email subject"
                className="flex-1 text-[13px] font-medium text-text-primary bg-transparent border border-transparent hover:border-gray-200 focus:border-primary/40 focus:bg-primary/[0.03] rounded px-2 py-1 -mx-1 transition-colors focus:outline-none disabled:cursor-not-allowed"
              />
            </div>

            {/* From / To row */}
            <div className="text-[11px] text-text-secondary mb-3 font-sans space-y-0.5">
              <div>
                <span className="text-text-label">From:</span>{" "}
                {renderWithMergeFields("{{AUDITOR_NAME}}", mode, values)}{" "}
                &lt;audits@bmico.com&gt;
              </div>
              <div>
                <span className="text-text-label">To:</span>{" "}
                {renderWithMergeFields("{{INSURED_NAME}}", mode, values)}
              </div>
            </div>

            {/* Email body — editable in serif (matches a polished email composer) */}
            <div className="font-[ui-serif,Georgia,serif] text-[13px] leading-relaxed text-text-primary">
              <InlineTextarea
                value={body.emailBody}
                onChange={(v) => updateField("emailBody", v)}
                disabled={disabled}
                rows={6}
                ariaLabel="Email body"
              />

              {/* When email-only (no PDF attached), records list appears inline below the email cover */}
              {!letterChecked && (
                <div className="mt-3">
                  <div className="font-semibold mb-1">Records we need from you:</div>
                  {recordsList}
                </div>
              )}

              {/* When PDF is attached, show a faux attachment chip */}
              {letterChecked && (
                <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded text-[11px] font-sans">
                  <svg className="w-3.5 h-3.5 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                  </svg>
                  <span className="text-text-secondary">
                    audit-notification-{values.POLICY_NUMBER || "policy"}.pdf
                  </span>
                  <span className="text-text-label">·</span>
                  <span className="text-text-label">1 page</span>
                </div>
              )}
            </div>

            <div className="text-[11px] text-text-label italic mt-3 font-sans">
              AI-drafted email cover. Click any line to edit.
            </div>
          </section>
        )}

        {/* ═════════════════ FORMAL LETTER (PDF, active tab) ═════════════════ */}
        {activeTab === "pdf" && (
          <section className="px-8 py-8" aria-label="PDF letter preview">
            {!letterChecked && (
              <div className="bg-accent-warning/10 border border-accent-warning/30 rounded px-3 py-2 text-[11px] text-text-secondary mb-3 font-sans">
                PDF letter channel is off. This preview is informational — toggle "Letter (PDF attached)" below to include it in the send.
              </div>
            )}
            <div className="flex items-center gap-2 text-[11px] text-text-label uppercase tracking-wider font-sans mb-4">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              audit-notification-{values.POLICY_NUMBER || "policy"}.pdf
            </div>

            <div className="font-[ui-serif,Georgia,serif] text-[13px] leading-relaxed text-text-primary">
              {/* ── Letterhead (fixed) ── */}
              <div className="border-b-[3px] border-[#C92A39] pb-3 mb-5 flex items-start justify-between gap-4">
                <div>
                  <img
                    src={asset("logos/buildersmutual.svg")}
                    alt="Builders Mutual"
                    className="h-9 mb-1"
                  />
                  <div className="text-[11px] text-text-secondary tracking-wide font-sans">
                    At work with you<sup>®</sup>
                  </div>
                </div>
                <div className="text-[11px] text-text-secondary text-right font-sans leading-relaxed">
                  Premium Audit Department
                  <br />
                  audits@bmico.com
                  <br />
                  buildersmutual.com
                </div>
              </div>

              {/* Date */}
              <div className="mb-4">{values.LETTER_DATE}</div>

              {/* Insured block */}
              <div className="mb-4">
                <div>{renderWithMergeFields("{{INSURED_NAME}}", mode, values)}</div>
                <div className="text-text-secondary text-[12px]">
                  {renderWithMergeFields("{{STREET_ADDRESS}}", mode, values)}
                </div>
                <div className="text-text-secondary text-[12px]">
                  {renderWithMergeFields("{{CITY_STATE_ZIP}}", mode, values)}
                </div>
              </div>

              {/* RE block */}
              <div className="mb-4">
                <div>
                  <strong>RE:</strong> Premium audit notice for policy{" "}
                  {renderWithMergeFields("{{POLICY_NUMBER}}", mode, values)}
                </div>
                <div className="text-text-secondary ml-10 text-[12px]">
                  Audit window: {renderWithMergeFields("{{EFFECTIVE_FROM}}", mode, values)} through{" "}
                  {renderWithMergeFields("{{EFFECTIVE_TO}}", mode, values)}
                </div>
                <div className="text-text-secondary ml-10 text-[12px]">
                  Audit type: {renderWithMergeFields("{{AUDIT_TYPE_LABEL}}", mode, values)}
                </div>
              </div>

              <p className="mb-3">Dear Policyholder,</p>

              {/* Intro — editable inline */}
              <InlineTextarea
                value={body.intro}
                onChange={(v) => updateField("intro", v)}
                disabled={disabled}
                rows={4}
                ariaLabel="Opening paragraph"
              />

              {/* Records — editable list */}
              <div className="mt-4 mb-1 font-semibold">Records we need from you:</div>
              {recordsList}

              {/* Deadline — editable inline */}
              <InlineTextarea
                value={body.deadline}
                onChange={(v) => updateField("deadline", v)}
                disabled={disabled}
                rows={3}
                ariaLabel="Deadline paragraph"
              />

              {/* Sign-off — editable inline */}
              <div className="mt-5">
                <InlineTextarea
                  value={body.signoff}
                  onChange={(v) => updateField("signoff", v)}
                  disabled={disabled}
                  rows={3}
                  ariaLabel="Sign-off"
                />
              </div>
            </div>
          </section>
        )}

      </div>

      {/* Footer hint */}
      <div className="px-4 py-2 border-t border-gray-100 bg-gray-50 text-[11px] text-text-label font-sans">
        Click any section to edit. Letterhead, address block, and merge fields are populated at send.
      </div>
    </div>
  );
}

// --- Tab header -----------------------------------------------------------

function TabHeader({
  active,
  enabled,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  enabled: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex items-center justify-center gap-2 px-4 py-3 text-caption font-medium transition-colors font-sans border-b-2 ${
        active
          ? "border-primary text-primary bg-white"
          : "border-transparent text-text-secondary bg-gray-50 hover:bg-gray-100 hover:text-text-primary"
      }`}
    >
      <span className={active ? "text-primary" : "text-text-label"}>{icon}</span>
      <span>{label}</span>
      {!enabled && (
        <span className="text-[10px] uppercase tracking-wider text-text-muted bg-gray-200 rounded px-1.5 py-0.5">
          off
        </span>
      )}
    </button>
  );
}

// --- Inline editable controls --------------------------------------------

// Textarea styled to blend with the letter typography. Hover reveals a subtle
// border; focus highlights the active section. Editable sections show plain
// {{MERGE_FIELD}} text (no chip styling inside a textarea), which is filled
// at send.
function InlineTextarea({
  value,
  onChange,
  disabled,
  rows,
  ariaLabel,
}: {
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
  rows: number;
  ariaLabel: string;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={rows}
      disabled={disabled}
      aria-label={ariaLabel}
      className="block w-full font-[ui-serif,Georgia,serif] text-[13px] leading-relaxed text-text-primary bg-transparent border border-transparent hover:border-gray-200 focus:border-primary/40 focus:bg-primary/[0.03] rounded px-2 py-1.5 -mx-2 transition-colors focus:outline-none resize-y disabled:cursor-not-allowed disabled:bg-gray-50/50 disabled:hover:border-transparent"
    />
  );
}

// One-line editable record entry, styled inline. Single-line input keeps each
// record visually short like a bullet item.
function InlineRecordInput({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className="flex-1 font-[ui-serif,Georgia,serif] text-[13px] leading-relaxed text-text-primary bg-transparent border border-transparent hover:border-gray-200 focus:border-primary/40 focus:bg-primary/[0.03] rounded px-2 py-1 -mx-2 transition-colors focus:outline-none disabled:cursor-not-allowed"
    />
  );
}
