import { useState } from "react";
import LoadingScreen from "./LoadingScreen";
import SystemLogo from "./SystemLogo";

interface PayrollIntegrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onIntegrationComplete: (systemName: string) => void;
  onManualUpload: () => void;
}

export default function PayrollIntegrationModal({
  isOpen,
  onClose,
  onIntegrationComplete,
  onManualUpload,
}: PayrollIntegrationModalProps) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [selectedSystem, setSelectedSystem] = useState<string | null>(null);

  const processingSteps = [
    { label: "Connecting to payroll system...", completed: false, current: false },
    { label: "Ingesting payroll data...", completed: false, current: false },
    { label: "Parsing payroll records...", completed: false, current: false },
    { label: "Completing payroll analysis...", completed: false, current: false },
  ];

  const handleConnect = async (systemName: string) => {
    setSelectedSystem(systemName);
    setIsConnecting(true);
    setCurrentStep(0);
    setProgress(0);

    // Simulate processing steps
    const stepDuration = 2000; // 2 seconds per step
    const progressInterval = 50;
    const progressIncrement = 100 / ((stepDuration / progressInterval) * processingSteps.length);

    let currentProgress = 0;
    const progressTimer = setInterval(() => {
      currentProgress += progressIncrement;
      if (currentProgress <= 100) {
        setProgress(Math.min(currentProgress, 100));
      }
    }, progressInterval);

    const stepTimer = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < processingSteps.length - 1) {
          return prev + 1;
        } else {
          clearInterval(stepTimer);
          clearInterval(progressTimer);
          setTimeout(() => {
            setIsConnecting(false);
            onIntegrationComplete(systemName);
            handleClose();
          }, 500);
          return prev;
        }
      });
    }, stepDuration);
  };

  const handleClose = () => {
    setIsConnecting(false);
    setCurrentStep(0);
    setProgress(0);
    setSelectedSystem(null);
    onClose();
  };

  if (!isOpen) return null;

  if (isConnecting) {
    const displaySteps = processingSteps.map((step, index) => ({
      ...step,
      completed: index < currentStep,
      current: index === currentStep,
    }));

    return (
      <LoadingScreen
        title={`Connecting to ${selectedSystem}`}
        subtitle="Processing payroll data..."
        progress={progress}
        steps={displaySteps}
      />
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={handleClose}>
      <div
        className="bg-white rounded-lg shadow-xl border border-gray-200 p-6 max-w-2xl w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-h2 text-text-primary font-semibold">Connect Payroll System</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <p className="text-body text-text-muted mb-6">
          Connect to your payroll system to automatically ingest and analyze payroll data, or upload a payroll file manually.
        </p>

        {/* Integration Options */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <button
            onClick={() => handleConnect("ADP")}
            className="flex flex-col items-center justify-center gap-3 p-6 border-2 border-gray-200 rounded-lg hover:border-primary hover:bg-primary/5 transition-all group"
          >
            <div className="w-16 h-16 flex items-center justify-center">
              <SystemLogo systemName="adp" className="h-12 w-12 object-contain" />
            </div>
            <div className="text-center">
              <span className="text-body font-semibold text-text-primary block">Connect ADP</span>
              <span className="text-caption text-text-muted">Automatic payroll sync</span>
            </div>
          </button>

          <button
            onClick={() => handleConnect("Gusto")}
            className="flex flex-col items-center justify-center gap-3 p-6 border-2 border-gray-200 rounded-lg hover:border-primary hover:bg-primary/5 transition-all group"
          >
            <div className="w-16 h-16 flex items-center justify-center">
              <SystemLogo systemName="gusto" className="h-12 w-12 object-contain" />
            </div>
            <div className="text-center">
              <span className="text-body font-semibold text-text-primary block">Connect Gusto</span>
              <span className="text-caption text-text-muted">Automatic payroll sync</span>
            </div>
          </button>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 h-px bg-gray-200"></div>
          <span className="text-caption text-text-muted">OR</span>
          <div className="flex-1 h-px bg-gray-200"></div>
        </div>

        {/* Manual Upload Option */}
        <button
          onClick={() => {
            onManualUpload();
            handleClose();
          }}
          className="w-full flex items-center justify-center gap-3 p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary hover:bg-primary/5 transition-all"
        >
          <svg
            className="w-6 h-6 text-gray-400"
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
          <span className="text-body font-medium text-text-primary">Upload Payroll File Manually</span>
        </button>
      </div>
    </div>
  );
}
