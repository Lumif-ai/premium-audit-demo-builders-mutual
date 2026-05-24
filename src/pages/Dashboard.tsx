import { useState, useEffect } from "react";
import KpiCard from "../components/KpiCard";
import PasSyncStatus from "../components/PasSyncStatus";
import SystemLogo from "../components/SystemLogo";
import OnboardingModal from "../components/OnboardingModal";
import { getPasSyncStatus } from "../services/mockDataService";
import { audits } from "../mockData";
import { SyncStatus } from "../types";

export default function Dashboard() {
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(getPasSyncStatus());
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Check if onboarding has been completed
  useEffect(() => {
    const onboardingCompleted = localStorage.getItem("onboarding_completed");
    if (!onboardingCompleted) {
      setShowOnboarding(true);
    }
  }, []);

  // Update sync status every 30 seconds to show it's "live"
  useEffect(() => {
    const interval = setInterval(() => {
      setSyncStatus(getPasSyncStatus());
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const handleOnboardingComplete = () => {
    setShowOnboarding(false);
    // Note: In a real app, we would refresh the policies list here
    // For demo purposes, the policies are already added to the mock data
  };

  return (
    <>
      {showOnboarding && <OnboardingModal onComplete={handleOnboardingComplete} />}
      <div className="space-y-6">
        <div>
          <h1 className="text-h1 text-text-primary font-semibold">Audit Pipeline Dashboard</h1>
          <p className="mt-1 text-body text-text-muted">Overview of your audit operations</p>
        </div>

        {/* PAS Integration Status - Prominent Display */}
        <PasSyncStatus syncStatus={syncStatus} />

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard title="Policies in audit window" value={audits.length} />
          <KpiCard title="Avg cycle time" value="18 days" />
          <KpiCard title="Additional premium identified" value="$3.2M" />
          <KpiCard title="% audits using payroll integrations" value="47%" />
        </div>

        {/* Connected Systems */}
        <div>
          <h2 className="text-h2 text-text-primary font-semibold mb-4">Connected Systems</h2>
          <div className="flex flex-wrap gap-4">
            {["CorePAS", "ADP", "Gusto", "Teams", "Gmail", "SharePoint", "Outlook"].map((system) => (
              <div
                key={system}
                className="bg-white rounded-lg shadow-sm border border-gray-200 px-6 py-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-accent-success"></div>
                  <SystemLogo 
                    systemName={system}
                    fallback={<span className="text-body font-medium text-text-primary">{system}</span>}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
