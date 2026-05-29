import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import AuditReportPreview from "../components/AuditReportPreview";
import {
  getAuditById,
  getPolicyById,
  issueReport,
  isReportIssued,
} from "../services/mockDataService";

// Pass Z — Route wrapper for the final audit report.
// Lives at /audit/:id/report. Handles "Issue" confirmation and back-navigation.

export default function AuditReport() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const audit = id ? getAuditById(id) : undefined;
  const policy = audit ? getPolicyById(audit.policyId) : undefined;
  const [confirming, setConfirming] = useState(false);
  // Local tick so the preview re-renders after issue (module-level Map is
  // truthful but React needs a state change to know).
  const [, setIssueTick] = useState(0);

  if (!audit || !policy) {
    return (
      <div className="p-8 text-center text-text-muted">
        Audit not found. <button onClick={() => navigate(-1)} className="text-primary underline">Go back</button>
      </div>
    );
  }

  const handleIssue = () => {
    if (isReportIssued(audit.id)) return;
    setConfirming(true);
  };

  const handleConfirmIssue = () => {
    issueReport(audit.id);
    setIssueTick((t) => t + 1);
    setConfirming(false);
  };

  return (
    <>
      <AuditReportPreview
        audit={audit}
        policy={policy}
        onIssue={handleIssue}
        onClose={() => navigate(`/audit/${audit.id}/workbench`)}
      />
      {confirming && (
        <div
          className="no-print fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirming(false);
          }}
        >
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-h3 font-semibold text-text-primary mb-2">
              Issue final audit report?
            </h2>
            <p className="text-body text-text-secondary mb-4 leading-relaxed">
              Issuing locks the report and stamps today as the Issue Date,
              starting the 15-day dispute window. The audit will be marked
              <strong> Completed</strong>. You won't be able to edit the
              auditor's notes after issue.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="px-4 py-2 text-caption text-text-secondary hover:text-text-primary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmIssue}
                className="px-5 py-2 text-caption font-medium text-white bg-primary rounded-md hover:bg-primary/90"
              >
                Issue and lock
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
