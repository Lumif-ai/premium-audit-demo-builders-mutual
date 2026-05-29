import { Reviewer } from "../types";

export const reviewers: Reviewer[] = [
  { id: "u-jane", name: "Jane Doe", role: "Auditor", initials: "JD" },
  { id: "u-mark", name: "Mark Chen", role: "Senior Auditor", initials: "MC" },
  { id: "u-sarah", name: "Sarah Patel", role: "Audit Director", initials: "SP" },
];

export const CURRENT_USER: Reviewer = reviewers[0];

export function findReviewer(id: string | undefined): Reviewer | undefined {
  if (!id) return undefined;
  return reviewers.find(r => r.id === id);
}
