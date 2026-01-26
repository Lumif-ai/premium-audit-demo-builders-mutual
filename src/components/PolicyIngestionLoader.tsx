import { useState, useEffect } from "react";
import LoadingScreen from "./LoadingScreen";

interface PolicyIngestionLoaderProps {
  onComplete: () => void;
  policyCount?: number;
}

export default function PolicyIngestionLoader({
  onComplete,
  policyCount = 0,
}: PolicyIngestionLoaderProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);

  const steps = [
    { label: "Pulling data from source...", completed: false, current: false },
    { label: "Ingesting policies...", completed: false, current: false },
    { label: "Analyzing classifications...", completed: false, current: false },
    { label: "Setting up audit triggers...", completed: false, current: false },
  ];

  useEffect(() => {
    const stepDuration = 2000; // 2 seconds per step
    const progressInterval = 50; // Update progress every 50ms
    const progressIncrement = 100 / ((stepDuration / progressInterval) * steps.length);

    let currentProgress = 0;
    const progressTimer = setInterval(() => {
      currentProgress += progressIncrement;
      if (currentProgress <= 100) {
        setProgress(Math.min(currentProgress, 100));
      }
    }, progressInterval);

    const stepTimer = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < steps.length - 1) {
          return prev + 1;
        } else {
          clearInterval(stepTimer);
          clearInterval(progressTimer);
          // Wait a bit before calling onComplete
          setTimeout(() => {
            onComplete();
          }, 500);
          return prev;
        }
      });
    }, stepDuration);

    return () => {
      clearInterval(stepTimer);
      clearInterval(progressTimer);
    };
  }, [onComplete]);

  const displaySteps = steps.map((step, index) => ({
    ...step,
    completed: index < currentStep,
    current: index === currentStep,
  }));

  return (
    <LoadingScreen
      title="Processing Policies"
      subtitle={
        policyCount > 0
          ? `Ingesting ${policyCount} polic${policyCount === 1 ? "y" : "ies"}...`
          : "Please wait while we process your policies"
      }
      progress={progress}
      steps={displaySteps}
    />
  );
}
