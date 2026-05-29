// Pass T — File catalog used by the in-app Finder-lookalike picker.
//
// We don't show the user's real Downloads folder; instead each upload
// affordance opens a custom modal populated with files that match the
// demo context (Acme disbursement register, Summit field notes, sub COI
// bundles, …). The picker returns real File objects with the chosen name
// but empty payloads — enough for the cosmetic "ingestion → parsed" flow
// the workbench already plays.

export type FileKind =
  | "pdf"
  | "csv"
  | "xlsx"
  | "docx"
  | "image"
  | "zip"
  | "txt";

export interface CatalogFile {
  name: string;
  sizeBytes: number;
  kind: FileKind;
  /** Human label shown in the "Kind" column, e.g. "PDF Document". */
  kindLabel: string;
  /** Human date for the "Date Added" column. */
  dateAdded: string;
  /** Tag for grouping/search; not shown. */
  tags?: string[];
}

/**
 * Catalog keys are formed by joining a base context with an optional
 * audit id, e.g. "disbursement:audit-1" or "field-notes:audit-4". The
 * picker falls back from specific → generic when the specific key is
 * missing.
 */
export type CatalogContext =
  | "disbursement"
  | "field-notes"
  | "missing-payroll"
  | "missing-tax"
  | "missing-coi"
  | "missing-subs"
  | "missing-meeting"
  | "missing-doc"
  | "documents"
  | "default";

const KIND_LABEL: Record<FileKind, string> = {
  pdf: "PDF Document",
  csv: "CSV Document",
  xlsx: "Microsoft Excel Workbook",
  docx: "Microsoft Word Document",
  image: "JPEG image",
  zip: "ZIP Archive",
  txt: "Plain Text Document",
};

function f(
  name: string,
  sizeBytes: number,
  kind: FileKind,
  dateAdded: string,
  tags?: string[],
): CatalogFile {
  return { name, sizeBytes, kind, kindLabel: KIND_LABEL[kind], dateAdded, tags };
}

// ---------------------------------------------------------------------------
// Per-audit catalogs. Keys are "<context>:<auditId>". Generic fallback is
// "<context>" alone. The picker looks up specific first, then generic.
// ---------------------------------------------------------------------------

const CATALOGS: Record<string, CatalogFile[]> = {
  // ---- Acme (audit-1) — current as of May 2026; Q1 2026 quarterly cycle ----
  "disbursement:audit-1": [
    f("acme-disbursement-register-2026-Q1.csv", 487_000, "csv", "Today at 9:14 AM"),
    f("acme-subcontractor-payments-2025-FY.xlsx", 1_280_000, "xlsx", "Yesterday at 4:18 PM"),
    f("acme-vendor-disbursement-report-2026-Q1.pdf", 2_410_000, "pdf", "May 22, 2026 at 11:02 AM"),
    f("acme-AP-aging-2026-Q1.xlsx", 612_000, "xlsx", "May 18, 2026 at 2:41 PM"),
    f("acme-GL-export-2026-Q1.csv", 904_000, "csv", "May 12, 2026 at 5:55 PM"),
    f("acme-payroll-register-2026-Q1.pdf", 1_840_000, "pdf", "May 8, 2026 at 10:11 AM"),
  ],
  "missing-coi:audit-1": [
    f("acme-subcontractor-COI-bundle-2026.zip", 4_120_000, "zip", "May 14, 2026 at 9:02 AM"),
    f("BlueRidge-Fabrication-COI-2026.pdf", 245_000, "pdf", "Mar 14, 2026 at 1:18 PM"),
    f("Coastal-Site-Services-COI-2026.pdf", 268_000, "pdf", "Feb 22, 2026 at 3:44 PM"),
    f("Apex-Welders-COI-renewal-2026.pdf", 231_000, "pdf", "Apr 02, 2026 at 11:30 AM"),
    f("PineRidge-Electrical-COI-2026.pdf", 254_000, "pdf", "Jan 17, 2026 at 4:21 PM"),
  ],
  "missing-payroll:audit-1": [
    f("acme-941-Q1-2026.pdf", 318_000, "pdf", "Apr 30, 2026 at 8:22 AM"),
    f("acme-941-Q4-2025.pdf", 312_000, "pdf", "Jan 31, 2026 at 8:14 AM"),
    f("acme-gusto-payroll-2026-Q1.xlsx", 1_400_000, "xlsx", "May 5, 2026 at 6:10 PM"),
    f("acme-W2-summary-2025.pdf", 224_000, "pdf", "Jan 28, 2026 at 9:00 AM"),
  ],
  "missing-tax:audit-1": [
    f("acme-941-Q1-2026.pdf", 318_000, "pdf", "Apr 30, 2026 at 8:22 AM"),
    f("acme-941-Q4-2025.pdf", 312_000, "pdf", "Jan 31, 2026 at 8:14 AM"),
    f("acme-941-Q3-2025.pdf", 309_000, "pdf", "Oct 31, 2025 at 9:11 AM"),
    f("acme-941-Q2-2025.pdf", 304_000, "pdf", "Jul 31, 2025 at 9:05 AM"),
    f("acme-940-FUTA-2025.pdf", 178_000, "pdf", "Jan 30, 2026 at 10:01 AM"),
  ],
  "missing-subs:audit-1": [
    f("acme-subcontractor-ledger-2026.xlsx", 612_000, "xlsx", "May 15, 2026 at 4:18 PM"),
    f("acme-sub-onboarding-log-2026.csv", 188_000, "csv", "May 12, 2026 at 9:33 AM"),
    f("acme-subcontract-agreements-2026.zip", 8_400_000, "zip", "Apr 18, 2026 at 3:12 PM"),
  ],

  // ---- BrightBuild (audit-2) ----
  "missing-payroll:audit-2": [
    f("brightbuild-adp-payroll-2026-Q1.xlsx", 980_000, "xlsx", "May 4, 2026 at 5:01 PM"),
    f("brightbuild-941-Q1-2026.pdf", 286_000, "pdf", "Apr 30, 2026 at 8:40 AM"),
    f("brightbuild-payroll-summary-2026-Q1.pdf", 1_240_000, "pdf", "Apr 30, 2026 at 4:18 PM"),
  ],
  "missing-coi:audit-2": [
    f("brightbuild-sub-COIs-2026.zip", 3_280_000, "zip", "May 1, 2026 at 11:14 AM"),
    f("NorthHill-Electric-COI-2026.pdf", 232_000, "pdf", "Feb 22, 2026 at 1:33 PM"),
    f("GreenLeaf-HVAC-COI-2026.pdf", 247_000, "pdf", "Mar 8, 2026 at 10:21 AM"),
  ],

  // ---- Summit Roofing (audit-4, FIELD audit; site visit was last week) ----
  "field-notes:audit-4": [
    f("summit-roofing-field-notes-2026-05-19.docx", 84_000, "docx", "May 19, 2026 at 3:14 PM"),
    f("summit-site-visit-summary-2026-05-19.pdf", 612_000, "pdf", "May 19, 2026 at 3:42 PM"),
    f("summit-roof-crew-headcount.docx", 38_000, "docx", "May 19, 2026 at 3:20 PM"),
    f("summit-jobsite-photos-2026-05-19.zip", 14_200_000, "zip", "May 19, 2026 at 3:33 PM"),
  ],
  "missing-payroll:audit-4": [
    f("summit-payroll-export-2026-Q1.csv", 412_000, "csv", "May 6, 2026 at 2:18 PM"),
    f("summit-941-Q1-2026.pdf", 298_000, "pdf", "Apr 30, 2026 at 9:12 AM"),
  ],

  // ---- Mountain View OCIP (audit-11) — most recent activity ----
  "field-notes:audit-11": [
    f("mountainview-OCIP-walkthrough-2026-05-25.docx", 92_000, "docx", "May 25, 2026 at 4:01 PM"),
    f("mountainview-wrap-up-enrollment-roster.pdf", 1_120_000, "pdf", "May 20, 2026 at 11:14 AM"),
    f("mountainview-site-visit-report.docx", 144_000, "docx", "May 25, 2026 at 4:23 PM"),
  ],
  "missing-coi:audit-11": [
    f("mountainview-OCIP-cert-WC-00-03-02.pdf", 198_000, "pdf", "May 15, 2026 at 9:00 AM"),
    f("mountainview-non-OCIP-subs-COI-bundle.zip", 1_840_000, "zip", "May 10, 2026 at 4:30 PM"),
    f("mountainview-CG-21-54-wrap-endorsement.pdf", 214_000, "pdf", "Apr 28, 2026 at 1:11 PM"),
  ],

  // ---- Generic / fallback ----
  disbursement: [
    f("subcontractor-payment-register-2026-Q1.csv", 412_000, "csv", "Today at 11:18 AM"),
    f("vendor-disbursement-report-2026-Q1.pdf", 2_180_000, "pdf", "May 18, 2026 at 3:18 PM"),
    f("payroll-register-2026-Q1.xlsx", 1_120_000, "xlsx", "May 10, 2026 at 1:42 PM"),
    f("GL-export-2026-Q1.csv", 884_000, "csv", "May 4, 2026 at 4:22 PM"),
  ],
  "field-notes": [
    f("site-visit-field-notes.docx", 76_000, "docx", "Yesterday at 4:01 PM"),
    f("field-audit-summary.pdf", 488_000, "pdf", "Yesterday at 4:21 PM"),
    f("crew-headcount-observations.docx", 41_000, "docx", "Yesterday at 4:15 PM"),
    f("jobsite-photos.zip", 9_800_000, "zip", "Yesterday at 4:28 PM"),
  ],
  "missing-payroll": [
    f("payroll-register-2026-Q1.pdf", 1_400_000, "pdf", "May 5, 2026"),
    f("941-quarterly-Q1-2026.pdf", 298_000, "pdf", "Apr 30, 2026"),
  ],
  "missing-coi": [
    f("subcontractor-COI-bundle-2026.zip", 3_400_000, "zip", "May 4, 2026"),
    f("vendor-COI-pack-2026.zip", 2_100_000, "zip", "Apr 24, 2026"),
  ],
  "missing-tax": [
    f("941-Q1-2026.pdf", 318_000, "pdf", "Apr 30, 2026"),
    f("941-Q4-2025.pdf", 312_000, "pdf", "Jan 31, 2026"),
    f("941-Q3-2025.pdf", 309_000, "pdf", "Oct 31, 2025"),
    f("941-Q2-2025.pdf", 304_000, "pdf", "Jul 31, 2025"),
  ],
  "missing-subs": [
    f("subcontractor-ledger-2026.xlsx", 488_000, "xlsx", "May 11, 2026"),
    f("subcontract-agreements-bundle.zip", 6_200_000, "zip", "Apr 18, 2026"),
  ],
  "missing-meeting": [
    f("teams-call-recording-2026-05-15.mp4", 142_000_000, "zip", "May 15, 2026 at 2:14 PM"),
    f("zoom-meeting-transcript.txt", 64_000, "txt", "May 15, 2026 at 2:42 PM"),
  ],
  "missing-doc": [
    f("supporting-document.pdf", 420_000, "pdf", "Today"),
    f("policy-attachment.pdf", 380_000, "pdf", "Yesterday"),
  ],
  documents: [
    f("subcontractor-payment-register.csv", 412_000, "csv", "Today at 11:18 AM"),
    f("subcontractor-COI-bundle-2026.zip", 3_400_000, "zip", "May 4, 2026"),
    f("payroll-register-2026-Q1.xlsx", 1_120_000, "xlsx", "May 7, 2026"),
    f("941-Q1-2026.pdf", 318_000, "pdf", "Apr 30, 2026"),
    f("field-audit-summary.pdf", 488_000, "pdf", "Yesterday"),
    f("site-visit-photos.zip", 8_900_000, "zip", "Yesterday"),
  ],
  default: [
    f("supporting-document.pdf", 420_000, "pdf", "Today"),
    f("payroll-register-2026-Q1.pdf", 1_400_000, "pdf", "May 5, 2026"),
    f("subcontractor-COI-bundle-2026.zip", 3_400_000, "zip", "May 4, 2026"),
    f("subcontractor-payment-register.csv", 412_000, "csv", "May 7, 2026"),
    f("field-audit-summary.pdf", 488_000, "pdf", "Yesterday"),
  ],
};

export function getCatalog(
  context: CatalogContext,
  auditId?: string,
): CatalogFile[] {
  if (auditId) {
    const specific = CATALOGS[`${context}:${auditId}`];
    if (specific) return specific;
  }
  return CATALOGS[context] ?? CATALOGS.default;
}

/**
 * Human size formatter matching the Finder column ("69 KB", "1.2 MB").
 */
export function formatCatalogSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(bytes >= 10 * 1024 * 1024 ? 0 : 1)} MB`;
}

/**
 * Turn a CatalogFile into a synthetic File object the callers can pass
 * through the existing pipeline. The payload is empty — the demo only
 * reads the filename and size.
 */
export function catalogToFile(entry: CatalogFile): File {
  const mime = mimeFor(entry.kind);
  // Blob accepts a payload; we keep it empty.
  return new File([new Blob([""], { type: mime })], entry.name, { type: mime });
}

function mimeFor(kind: FileKind): string {
  switch (kind) {
    case "pdf":
      return "application/pdf";
    case "csv":
      return "text/csv";
    case "xlsx":
      return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    case "docx":
      return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    case "image":
      return "image/jpeg";
    case "zip":
      return "application/zip";
    case "txt":
      return "text/plain";
  }
}
