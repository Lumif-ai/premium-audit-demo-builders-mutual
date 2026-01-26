import { SyncStatus } from "../types";
import { useEffect, useState } from "react";

interface PasSyncStatusProps {
  syncStatus: SyncStatus;
}

export default function PasSyncStatus({ syncStatus }: PasSyncStatusProps) {
  const [timeSinceSync, setTimeSinceSync] = useState<string>("");

  useEffect(() => {
    const updateTimeSinceSync = () => {
      const now = new Date();
      const lastSync = new Date(syncStatus.lastSyncedAt);
      const diffMs = now.getTime() - lastSync.getTime();
      const diffSeconds = Math.floor(diffMs / 1000);
      const diffMinutes = Math.floor(diffSeconds / 60);
      const diffHours = Math.floor(diffMinutes / 60);

      if (diffSeconds < 60) {
        setTimeSinceSync(`${diffSeconds} seconds ago`);
      } else if (diffMinutes < 60) {
        setTimeSinceSync(`${diffMinutes} minute${diffMinutes !== 1 ? "s" : ""} ago`);
      } else if (diffHours < 24) {
        setTimeSinceSync(`${diffHours} hour${diffHours !== 1 ? "s" : ""} ago`);
      } else {
        const diffDays = Math.floor(diffHours / 24);
        setTimeSinceSync(`${diffDays} day${diffDays !== 1 ? "s" : ""} ago`);
      }
    };

    updateTimeSinceSync();
    const interval = setInterval(updateTimeSinceSync, 1000); // Update every second

    return () => clearInterval(interval);
  }, [syncStatus.lastSyncedAt]);

  const formatDateTime = (isoString: string) => {
    return new Date(isoString).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const getStatusColor = () => {
    switch (syncStatus.status) {
      case "ACTIVE":
        return "bg-accent-success";
      case "SYNCING":
        return "bg-accent-warning";
      case "ERROR":
        return "bg-primary";
      default:
        return "bg-gray-400";
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-h2 text-text-primary font-semibold">PAS Integration</h3>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${getStatusColor()} animate-pulse`}></div>
              <span className="text-body font-medium text-text-primary">
                {syncStatus.status}
              </span>
            </div>
          </div>
          <p className="text-body text-text-muted">
            Continuously monitoring policies from {syncStatus.system}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1">
          <p className="text-caption text-text-label">Last Synced</p>
          <p className="text-body font-semibold text-text-primary">{timeSinceSync}</p>
          <p className="text-caption text-text-muted">
            {formatDateTime(syncStatus.lastSyncedAt)}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-caption text-text-label">Policies Monitored</p>
          <p className="text-body font-semibold text-text-primary">
            {syncStatus.policiesMonitored} policies
          </p>
          {syncStatus.lastPolicyDetected && (
            <p className="text-caption text-text-muted">
              Last detected: {formatDateTime(syncStatus.lastPolicyDetected)}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex items-center gap-2 text-caption text-text-muted">
          <svg
            className="w-4 h-4 text-accent-success"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 10V3L4 14h7v7l9-11h-7z"
            />
          </svg>
          <span>Real-time sync active • Monitoring for new audit triggers</span>
        </div>
      </div>
    </div>
  );
}
