import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import sgMail from "@sendgrid/mail";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json());

// Initialize SendGrid
const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY;
if (SENDGRID_API_KEY) {
  sgMail.setApiKey(SENDGRID_API_KEY);
}

// Types for request/response
interface Policy {
  id: string;
  name: string;
  policyNumber: string;
  effectiveFrom: string;
  effectiveTo: string;
  writtenPremium: number;
  classCodes: string[];
  broker: string;
  industry: string;
  primaryState: string;
  additionalStates?: string[];
}

interface Audit {
  id: string;
  policyId: string;
  type: string;
  status: string;
  triggeredAt: string;
  dueDate: string;
  assignedAuditor: string;
  predictedChangePercent: number;
  volatility: string;
}

interface EmailRequest {
  policy: Policy;
  audit: Audit;
}

interface EmailResponse {
  success: boolean;
  message?: string;
}

/**
 * Email template for audit initiation notification
 */
function createAuditEmailTemplate(policy: Policy, audit: Audit): string {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const auditTypeDisplay = audit.type.replace("_", " ");
  const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .header {
            background-color: #2563eb;
            color: white;
            padding: 20px;
            border-radius: 8px 8px 0 0;
          }
          .content {
            background-color: #ffffff;
            border: 1px solid #e5e7eb;
            border-top: none;
            padding: 30px;
            border-radius: 0 0 8px 8px;
          }
          .section {
            margin-bottom: 24px;
          }
          .section-title {
            font-size: 18px;
            font-weight: 600;
            color: #111827;
            margin-bottom: 12px;
            border-bottom: 2px solid #e5e7eb;
            padding-bottom: 8px;
          }
          .info-row {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            border-bottom: 1px solid #f3f4f6;
          }
          .info-label {
            font-weight: 500;
            color: #6b7280;
          }
          .info-value {
            color: #111827;
            text-align: right;
          }
          .button {
            display: inline-block;
            background-color: #2563eb;
            color: white;
            padding: 12px 24px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 500;
            margin-top: 20px;
          }
          .button:hover {
            background-color: #1d4ed8;
          }
          .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            font-size: 14px;
            color: #6b7280;
            text-align: center;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 style="margin: 0; font-size: 24px;">New Audit Initiated</h1>
        </div>
        <div class="content">
          <p>A new audit has been started for the following policy:</p>
          
          <div class="section">
            <div class="section-title">Policy Details</div>
            <div class="info-row">
              <span class="info-label">Policy Name:</span>
              <span class="info-value">${policy.name}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Policy Number:</span>
              <span class="info-value">${policy.policyNumber}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Written Premium:</span>
              <span class="info-value">${formatCurrency(policy.writtenPremium)}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Industry:</span>
              <span class="info-value">${policy.industry}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Primary State:</span>
              <span class="info-value">${policy.primaryState}</span>
            </div>
            ${policy.additionalStates && policy.additionalStates.length > 0 ? `
            <div class="info-row">
              <span class="info-label">Additional States:</span>
              <span class="info-value">${policy.additionalStates.join(", ")}</span>
            </div>
            ` : ""}
            <div class="info-row">
              <span class="info-label">Class Codes:</span>
              <span class="info-value">${policy.classCodes.join(", ")}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Broker:</span>
              <span class="info-value">${policy.broker}</span>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Audit Information</div>
            <div class="info-row">
              <span class="info-label">Audit Type:</span>
              <span class="info-value">${auditTypeDisplay}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Status:</span>
              <span class="info-value">${audit.status.replace("_", " ")}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Assigned Auditor:</span>
              <span class="info-value">${audit.assignedAuditor}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Due Date:</span>
              <span class="info-value">${formatDate(audit.dueDate)}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Predicted Change:</span>
              <span class="info-value">+${audit.predictedChangePercent}%</span>
            </div>
            <div class="info-row">
              <span class="info-label">Volatility:</span>
              <span class="info-value">${audit.volatility}</span>
            </div>
          </div>

          <a href="${frontendUrl}/audit/${audit.id}" class="button">
            View Audit in Portal
          </a>

          <div class="footer">
            <p>This is an automated notification from the Premium Audit Demo system.</p>
            <p>Audit ID: ${audit.id}</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

/**
 * POST /api/send-audit-email
 * Sends an email notification when an audit is started
 */
app.post("/api/send-audit-email", async (req, res) => {
  try {
    // Validate request body
    const { policy, audit }: EmailRequest = req.body;

    if (!policy || !audit) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields: policy and audit are required",
      } as EmailResponse);
    }

    // Validate required policy fields
    if (!policy.id || !policy.name || !policy.policyNumber) {
      return res.status(400).json({
        success: false,
        message: "Invalid policy data: missing required fields",
      } as EmailResponse);
    }

    // Validate required audit fields
    if (!audit.id || !audit.policyId) {
      return res.status(400).json({
        success: false,
        message: "Invalid audit data: missing required fields",
      } as EmailResponse);
    }

    // Check if SendGrid API key is configured
    if (!SENDGRID_API_KEY) {
      console.warn("SendGrid API key not configured. Email notification skipped.");
      return res.status(200).json({
        success: false,
        message: "SendGrid API key not configured. Email notification skipped.",
      } as EmailResponse);
    }

    // Create email template
    const htmlContent = createAuditEmailTemplate(policy, audit);
    
    // Create plain text version
    const formatCurrency = (amount: number) => {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(amount);
    };

    const textContent = `
New Audit Initiated

Policy Details:
- Policy Name: ${policy.name}
- Policy Number: ${policy.policyNumber}
- Written Premium: ${formatCurrency(policy.writtenPremium)}
- Industry: ${policy.industry}
- Primary State: ${policy.primaryState}
- Class Codes: ${policy.classCodes.join(", ")}
- Broker: ${policy.broker}

Audit Information:
- Audit Type: ${audit.type.replace("_", " ")}
- Status: ${audit.status.replace("_", " ")}
- Assigned Auditor: ${audit.assignedAuditor}
- Due Date: ${new Date(audit.dueDate).toLocaleDateString()}
- Predicted Change: +${audit.predictedChangePercent}%
- Volatility: ${audit.volatility}

View Audit: ${process.env.FRONTEND_URL || "http://localhost:5173"}/audit/${audit.id}

Audit ID: ${audit.id}
    `.trim();

    // Send email via SendGrid
    const msg = {
      to: "aditya@lumif.ai", // Hardcoded recipient as per requirements
      from: {
        email: process.env.SENDGRID_FROM_EMAIL || "noreply@lumif.ai",
        name: "Acme Insurance Ltd.",
      },
      subject: `New Audit Initiated: ${policy.name} (${policy.policyNumber})`,
      html: htmlContent,
      text: textContent,
    };

    await sgMail.send(msg);
    
    console.log(`Audit initiation email sent successfully for audit ${audit.id}`);
    
    return res.status(200).json({
      success: true,
      message: "Email sent successfully",
    } as EmailResponse);
  } catch (error) {
    console.error("Failed to send audit initiation email:", error);
    
    // Extract error message
    let errorMessage = "Failed to send email";
    if (error instanceof Error) {
      errorMessage = error.message;
    } else if (typeof error === "object" && error !== null && "response" in error) {
      const sgError = error as { response?: { body?: { errors?: Array<{ message?: string }> } } };
      if (sgError.response?.body?.errors?.[0]?.message) {
        errorMessage = sgError.response.body.errors[0].message;
      }
    }

    return res.status(500).json({
      success: false,
      message: errorMessage,
    } as EmailResponse);
  }
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "sendgrid-email-api" });
});

// Start server
app.listen(PORT, () => {
  console.log(`Email API server running on port ${PORT}`);
  console.log(`Frontend URL: ${process.env.FRONTEND_URL || "http://localhost:5173"}`);
  if (!SENDGRID_API_KEY) {
    console.warn("⚠️  WARNING: SENDGRID_API_KEY not set. Email functionality will be disabled.");
  }
});
