import { Policy, Audit } from "../types";

// Backend API URL - defaults to localhost:3001 for development
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

/**
 * Send email notification when an audit is started
 * Calls the backend API which handles SendGrid integration
 * @param policy The policy associated with the audit
 * @param audit The audit that was created
 * @returns Promise that resolves when email is sent (or fails gracefully)
 */
export async function sendAuditInitiationEmail(
  policy: Policy,
  audit: Audit
): Promise<void> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/send-audit-email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        policy,
        audit,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      // Server returned an error response
      console.error(
        `Failed to send audit initiation email: ${result.message || "Unknown error"}`
      );
      return;
    }

    if (result.success) {
      console.log(`Audit initiation email sent successfully for audit ${audit.id}`);
    } else {
      console.warn(
        `Email notification skipped: ${result.message || "Unknown reason"}`
      );
    }
  } catch (error) {
    // Network error or other exception
    // Log error but don't throw - we don't want email failures to block audit creation
    console.error("Failed to send audit initiation email:", error);
    if (error instanceof Error) {
      console.error("Error details:", error.message);
    }
  }
}
