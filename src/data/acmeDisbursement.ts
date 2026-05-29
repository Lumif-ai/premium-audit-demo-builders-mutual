import disbursementJson from "../../demo-fixtures/acme-disbursement.json";
import type { DisbursementReport } from "../types";

// Typed export of the Acme Construction disbursement report fixture.
// Source: demo-fixtures/acme-disbursement.json (38 line items, $3.2M total).
export const acmeDisbursement: DisbursementReport = disbursementJson as DisbursementReport;
