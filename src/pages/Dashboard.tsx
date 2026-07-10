import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import KpiCard from "../components/KpiCard";
import PasSyncStatus from "../components/PasSyncStatus";
import SystemLogo from "../components/SystemLogo";
import OnboardingModal from "../components/OnboardingModal";
import { getKickoffPipeline, getPasSyncStatus } from "../services/mockDataService";
import { audits } from "../mockData";
import { SyncStatus } from "../types";

export default function Dashboard() {
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(getPasSyncStatus());
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Check if onboarding has been completed.
  // `?onboarding=1` forces the modal regardless of localStorage so a recorded
  // demo can always start at the onboarding flow (and re-run cleanly per take).
  useEffect(() => {
    const forceOnboarding =
      new URLSearchParams(window.location.search).get("onboarding") === "1";
    const onboardingCompleted = localStorage.getItem("onboarding_completed");
    if (forceOnboarding || !onboardingCompleted) {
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
    // Persist so the modal doesn't re-appear on reload (fixed: was previously not setting this flag).
    try {
      localStorage.setItem("onboarding_completed", "true");
    } catch {
      // localStorage may be unavailable (private browsing, etc.) — fall through, modal just won't persist.
    }
    setShowOnboarding(false);
  };

  return (
    <>
      {showOnboarding && <OnboardingModal onComplete={handleOnboardingComplete} />}
      <div className="space-y-6">
        <div>
          <h1 className="text-h1 text-text-primary font-semibold">Audit Pipeline Dashboard</h1>
          <p className="mt-1 text-body text-text-muted">Overview of your audit operations</p>
        </div>

        {/* Kickoff callout — surfaces NOT_STARTED audits + pre-audit policies awaiting notification */}
        <KickoffCallout />

        {/* PAS Integration Status - Prominent Display */}
        <PasSyncStatus syncStatus={syncStatus} />

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard title="Policies in audit window" value={audits.length} />
          <KpiCard title="Avg cycle time" value="18 days" />
          <KpiCard title="Additional premium identified" value="$1.6M" />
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

function KickoffCallout() {
  // Pull pipeline at render time so changes from AuditQueue are reflected on return navigation.
  const pipeline = getKickoffPipeline();
  const pending = pipeline.filter((e) => !e.notificationSent);
  if (pending.length === 0) return null;
  const urgent = pending.filter((e) => {
    const days = Math.ceil((new Date(e.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return days <= 14;
  }).length;
  return (
    <Link
      to="/audit-queue"
      className="block bg-primary/5 border border-primary/20 hover:border-primary/40 hover:bg-primary/10 rounded-lg px-5 py-4 transition-colors group"
    >
      <div className="flex items-center gap-4">
        <span className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center" aria-hidden="true">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-h3 font-semibold tabular-nums text-text-primary">{pending.length}</span>
            <span className="text-body text-text-primary">
              {pending.length === 1 ? "audit" : "audits"} awaiting notification
            </span>
            {urgent > 0 && (
              <span className="text-caption text-accent-warning font-medium">
                · {urgent} urgent
              </span>
            )}
          </div>
          <div className="text-caption text-text-secondary mt-0.5">
            Review the AI-drafted audit notification letter and send to selected insureds from the queue.
          </div>
        </div>
        <span className="flex-shrink-0 inline-flex items-center gap-1 text-caption text-primary font-medium">
          Open upcoming audit queue
          <svg className="w-4 h-4 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </span>
      </div>
    </Link>
  );
}
