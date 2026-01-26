import { useState } from "react";
import PasIntegrationSetup from "./PasIntegrationSetup";
import ManualImportModal from "./ManualImportModal";

interface OnboardingModalProps {
  onComplete: () => void;
}

type OnboardingStep = "welcome" | "pas-integration" | "manual-import";

export default function OnboardingModal({ onComplete }: OnboardingModalProps) {
  const [currentStep, setCurrentStep] = useState<OnboardingStep>("welcome");

  const handlePasIntegration = () => {
    setCurrentStep("pas-integration");
  };

  const handleManualImport = () => {
    setCurrentStep("manual-import");
  };

  const handleComplete = () => {
    localStorage.setItem("onboarding_completed", "true");
    onComplete();
  };

  if (currentStep === "pas-integration") {
    return <PasIntegrationSetup onComplete={handleComplete} onBack={() => setCurrentStep("welcome")} />;
  }

  if (currentStep === "manual-import") {
    return <ManualImportModal onComplete={handleComplete} onBack={() => setCurrentStep("welcome")} />;
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl border border-gray-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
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
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h2 className="text-h1 text-text-primary font-semibold mb-2">
              Welcome to Lumif.ai Audit Platform
            </h2>
            <p className="text-body text-text-muted">
              Get started by importing your policies. Choose one of the options below.
            </p>
          </div>

          {/* Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {/* PAS Integration Option */}
            <button
              onClick={handlePasIntegration}
              className="p-6 border-2 border-gray-200 rounded-lg hover:border-primary hover:bg-primary/5 transition-all text-left group"
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <svg
                    className="w-6 h-6 text-primary"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                    />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-h3 text-text-primary font-semibold mb-2">
                    Enable PAS Integration
                  </h3>
                  <p className="text-body text-text-muted">
                    Connect to your Policy Administration System for automatic policy monitoring and
                    real-time sync.
                  </p>
                </div>
              </div>
            </button>

            {/* Manual Import Option */}
            <button
              onClick={handleManualImport}
              className="p-6 border-2 border-gray-200 rounded-lg hover:border-primary hover:bg-primary/5 transition-all text-left group"
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <svg
                    className="w-6 h-6 text-primary"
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
                <div className="flex-1">
                  <h3 className="text-h3 text-text-primary font-semibold mb-2">
                    Manual Import
                  </h3>
                  <p className="text-body text-text-muted">
                    Upload a CSV or Excel file with your policy data for one-time import.
                  </p>
                </div>
              </div>
            </button>
          </div>

          {/* Footer */}
          <div className="text-center">
            <button
              onClick={handleComplete}
              className="text-body text-text-muted hover:text-text-primary underline"
            >
              Skip for now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
