import { useState } from "react";
import PolicyIngestionLoader from "./PolicyIngestionLoader";
import { setupPasIntegration, importPoliciesFromPas } from "../services/mockDataService";

interface PasIntegrationSetupProps {
  onComplete: () => void;
  onBack: () => void;
}

type SetupStep = "form" | "connecting" | "ingesting" | "complete";

export default function PasIntegrationSetup({
  onComplete,
  onBack,
}: PasIntegrationSetupProps) {
  const [step, setStep] = useState<SetupStep>("form");
  // Pre-filled with demo values so the recorded click-through is a single click
  // on "Connect & Import" (presenter can still type over them on camera).
  const [connectionUrl, setConnectionUrl] = useState("https://pas.bmico.com/api/v2");
  const [apiKey, setApiKey] = useState("gw-demo-key-0000-0000");
  const [policiesImported, setPoliciesImported] = useState(0);

  const handleConnect = async () => {
    if (!connectionUrl.trim() || !apiKey.trim()) {
      return;
    }

    setStep("connecting");

    // Simulate connection process
    setTimeout(() => {
      setupPasIntegration(connectionUrl, apiKey);
      setStep("ingesting");
      
      // Simulate policy import
      const importedPolicies = importPoliciesFromPas();
      setPoliciesImported(importedPolicies.length);
    }, 2000);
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

  if (step === "connecting") {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl border border-gray-200 p-8 max-w-md w-full">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
            </div>
            <h2 className="text-h2 text-text-primary font-semibold mb-2">
              Connecting to PAS
            </h2>
            <p className="text-body text-text-muted">
              Establishing secure connection...
            </p>
          </div>
        </div>
      </div>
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
              Integration Complete!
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
      <div className="bg-white rounded-lg shadow-xl border border-gray-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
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
              PAS Integration Setup
            </h2>
            <p className="text-body text-text-muted">
              Connect to your Policy Administration System to automatically monitor and sync policies.
            </p>
          </div>

          {/* Form */}
          <div className="space-y-6">
            <div>
              <label className="block text-body font-medium text-text-primary mb-2">
                PAS Connection URL
              </label>
              <input
                type="text"
                value={connectionUrl}
                onChange={(e) => setConnectionUrl(e.target.value)}
                placeholder="https://pas.example.com/api"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              <p className="text-caption text-text-muted mt-1">
                Enter the API endpoint URL for your PAS system
              </p>
            </div>

            <div>
              <label className="block text-body font-medium text-text-primary mb-2">
                API Key
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Enter your API key"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              <p className="text-caption text-text-muted mt-1">
                Your secure API key for authentication
              </p>
            </div>

            {/* Info Box */}
            {/* <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex gap-3">
                <svg
                  className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <div>
                  <p className="text-body font-medium text-blue-900 mb-1">
                    Demo Mode
                  </p>
                  <p className="text-caption text-blue-700">
                    For this demo, any URL and API key will work. In production, this would
                    establish a real connection to your PAS system.
                  </p>
                </div>
              </div>
            </div> */}

            {/* Actions */}
            <div className="flex gap-4 pt-4">
              <button
                onClick={onBack}
                className="flex-1 px-6 py-3 border border-gray-300 rounded-lg text-body font-medium text-text-primary hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConnect}
                disabled={!connectionUrl.trim() || !apiKey.trim()}
                className="flex-1 px-6 py-3 bg-primary text-white rounded-lg text-body font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Connect & Import
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
