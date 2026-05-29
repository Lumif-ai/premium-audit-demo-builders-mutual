import { useState, useRef } from "react";
import PolicyIngestionLoader from "./PolicyIngestionLoader";
import { importPoliciesFromFile } from "../services/mockDataService";

interface ManualImportModalProps {
  onComplete: () => void;
  onBack: () => void;
}

type ImportStep = "upload" | "preview" | "ingesting" | "complete";

export default function ManualImportModal({
  onComplete,
  onBack,
}: ManualImportModalProps) {
  const [step, setStep] = useState<ImportStep>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [policiesImported, setPoliciesImported] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      // Simulate file parsing for preview
      setTimeout(() => {
        const mockPreview = [
          {
            name: "Acme Construction, Inc.",
            policyNumber: "WC-123456",
            effectiveFrom: "2024-01-01",
            effectiveTo: "2025-01-01",
            writtenPremium: 72500,
          },
          {
            name: "BrightBuild Renovations, LLC",
            policyNumber: "WC-654321",
            effectiveFrom: "2024-02-01",
            effectiveTo: "2025-02-01",
            writtenPremium: 48500,
          },
          {
            name: "Keystone Concrete & Foundation",
            policyNumber: "WC-789012",
            effectiveFrom: "2024-03-01",
            effectiveTo: "2025-03-01",
            writtenPremium: 125000,
          },
        ];
        setPreviewData(mockPreview);
        setStep("preview");
      }, 500);
    }
  };

  const handleImport = () => {
    if (!file) return;

    setStep("ingesting");
    const importedPolicies = importPoliciesFromFile(file);
    setPoliciesImported(importedPolicies.length);
  };

  const handleIngestionComplete = () => {
    setStep("complete");
    setTimeout(() => {
      onComplete();
    }, 1000);
  };

  if (step === "ingesting") {
    return (
      <PolicyIngestionLoader
        onComplete={handleIngestionComplete}
        policyCount={policiesImported}
      />
    );
  }

  if (step === "complete") {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl border border-gray-200 p-8 max-w-md w-full">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent-success/10 mb-4">
              <svg
                className="w-8 h-8 text-accent-success"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h2 className="text-h2 text-text-primary font-semibold mb-2">
              Import Complete!
            </h2>
            <p className="text-body text-text-muted">
              Successfully imported {policiesImported} polic{policiesImported === 1 ? "y" : "ies"}.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl border border-gray-200 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-8">
          {/* Header */}
          <div className="mb-6">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-body text-text-muted hover:text-text-primary mb-4"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              Back
            </button>
            <h2 className="text-h1 text-text-primary font-semibold mb-2">
              Manual Policy Import
            </h2>
            <p className="text-body text-text-muted">
              Upload a CSV or Excel file containing your policy data.
            </p>
          </div>

          {step === "upload" ? (
            <>
              {/* Upload Area */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-all"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <svg
                      className="w-8 h-8 text-primary"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      />
                    </svg>
                  </div>
                  <h3 className="text-h3 text-text-primary font-semibold mb-2">
                    Click to upload or drag and drop
                  </h3>
                  <p className="text-body text-text-muted mb-4">
                    CSV or Excel files only (max 10MB)
                  </p>
                  {file && (
                    <div className="mt-4 px-4 py-2 bg-gray-50 rounded-lg">
                      <p className="text-body text-text-primary font-medium">{file.name}</p>
                      <p className="text-caption text-text-muted">
                        {(file.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* File Format Info */}
              <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h4 className="text-body font-medium text-text-primary mb-2">
                  Expected File Format
                </h4>
                <p className="text-caption text-text-muted mb-2">
                  Your file should include the following columns:
                </p>
                <ul className="text-caption text-text-muted list-disc list-inside space-y-1">
                  <li>Policy Name</li>
                  <li>Policy Number</li>
                  <li>Effective From (YYYY-MM-DD)</li>
                  <li>Effective To (YYYY-MM-DD)</li>
                  <li>Written Premium</li>
                  <li>Class Codes (comma-separated)</li>
                  <li>Broker</li>
                  <li>Industry</li>
                  <li>Primary State</li>
                </ul>
              </div>
            </>
          ) : (
            <>
              {/* Preview */}
              <div className="mb-6">
                <h3 className="text-h3 text-text-primary font-semibold mb-4">
                  Preview ({previewData.length} policies)
                </h3>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-caption font-medium text-text-label">
                            Policy Name
                          </th>
                          <th className="px-4 py-3 text-left text-caption font-medium text-text-label">
                            Policy Number
                          </th>
                          <th className="px-4 py-3 text-left text-caption font-medium text-text-label">
                            Premium
                          </th>
                          <th className="px-4 py-3 text-left text-caption font-medium text-text-label">
                            Effective Period
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {previewData.map((policy, index) => (
                          <tr key={index} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-body text-text-primary">
                              {policy.name}
                            </td>
                            <td className="px-4 py-3 text-body text-text-primary">
                              {policy.policyNumber}
                            </td>
                            <td className="px-4 py-3 text-body text-text-primary">
                              ${policy.writtenPremium.toLocaleString()}
                            </td>
                            <td className="px-4 py-3 text-body text-text-primary">
                              {policy.effectiveFrom} to {policy.effectiveTo}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-4">
                <button
                  onClick={() => {
                    setStep("upload");
                    setFile(null);
                    setPreviewData([]);
                  }}
                  className="flex-1 px-6 py-3 border border-gray-300 rounded-lg text-body font-medium text-text-primary hover:bg-gray-50 transition-colors"
                >
                  Change File
                </button>
                <button
                  onClick={handleImport}
                  className="flex-1 px-6 py-3 bg-primary text-white rounded-lg text-body font-medium hover:bg-primary/90 transition-colors"
                >
                  Import Policies
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
