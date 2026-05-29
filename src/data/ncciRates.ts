// NCCI class code rates per $100 of payroll.
// Credible placeholders modeled on NC construction bureau rates ~2024-2025.
// In a production system these would come from a state/year-aware service.
//
// Used by Pass H (Premium Calculation Layer) to estimate the premium delta
// when an auditor confirms a subcontractor without a Certificate of Insurance.

export interface NcciRate {
  code: string;
  description: string;
  ratePer100: number;       // dollars of premium per $100 of payroll
}

const NCCI_RATES: Record<string, NcciRate> = {
  "5040": { code: "5040", description: "Iron Erection", ratePer100: 11.0 },
  "5213": { code: "5213", description: "Concrete Construction", ratePer100: 7.5 },
  "5403": { code: "5403", description: "Carpentry NOC", ratePer100: 8.0 },
  "5445": { code: "5445", description: "Wallboard Installation", ratePer100: 5.0 },
  "5462": { code: "5462", description: "Glazing", ratePer100: 9.0 },
  "5474": { code: "5474", description: "Painting", ratePer100: 7.0 },
  "5479": { code: "5479", description: "Insulation Work", ratePer100: 7.0 },
  "5538": { code: "5538", description: "Sheet Metal", ratePer100: 8.0 },
  "5551": { code: "5551", description: "Roofing", ratePer100: 22.0 },
  "5645": { code: "5645", description: "Carpentry — Residential", ratePer100: 8.0 },
  "5651": { code: "5651", description: "Carpentry — Detached", ratePer100: 7.0 },
  "5703": { code: "5703", description: "Building Wrecking", ratePer100: 15.0 },
  "5348": { code: "5348", description: "Ceramic Tile", ratePer100: 5.0 },
  "5183": { code: "5183", description: "Plumbing", ratePer100: 6.0 },
  "5190": { code: "5190", description: "Electrical Wiring", ratePer100: 3.5 },
  "6217": { code: "6217", description: "Excavation", ratePer100: 10.0 },
  "3724": { code: "3724", description: "Welding — Field", ratePer100: 8.0 },
  "3030": { code: "3030", description: "Steel Fabrication", ratePer100: 6.5 },
  "8810": { code: "8810", description: "Clerical Office", ratePer100: 0.25 },
  "5606": { code: "5606", description: "Contractor — Executive Supervisor", ratePer100: 6.9 },
};

// Default rate to use when the class code is unknown.
// Mid-range construction trade rate — won't surprise the demo.
const FALLBACK_RATE_PER_100 = 7.5;

/**
 * Extract the primary (first) NCCI class code from a suggestedClassCode string.
 * Inputs look like: "5040 Iron Erection or 3030 Steel Fabrication (verify scope)"
 * Returns: "5040"
 */
export function extractPrimaryClassCode(suggested: string | undefined): string | null {
  if (!suggested) return null;
  const match = suggested.match(/^(\d{4})/);
  return match ? match[1] : null;
}

export function getNcciRate(classCode: string | null): NcciRate {
  if (classCode && NCCI_RATES[classCode]) return NCCI_RATES[classCode];
  return {
    code: classCode ?? "—",
    description: "Construction trade (estimated)",
    ratePer100: FALLBACK_RATE_PER_100,
  };
}

/**
 * Calculate premium delta for an unverified subcontractor's payroll exposure.
 * payroll = the sub's total payments; rate from the NCCI class code.
 */
export function calculatePremiumImpact(payroll: number, classCode: string | null): number {
  const rate = getNcciRate(classCode);
  return Math.round((payroll * rate.ratePer100) / 100);
}
