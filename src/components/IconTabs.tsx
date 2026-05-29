import { useState, ReactNode } from "react";

interface Tab {
  id: string;
  label: string;
  icon: ReactNode;
  content: ReactNode;
}

interface IconTabsProps {
  tabs: Tab[];
  defaultTab?: string;
  // Optional controlled mode — if both provided, parent owns the active tab.
  activeTab?: string;
  onTabChange?: (id: string) => void;
}

export default function IconTabs({ tabs, defaultTab, activeTab: controlledActive, onTabChange }: IconTabsProps) {
  const [internalActiveTab, setInternalActiveTab] = useState(defaultTab || tabs[0]?.id);
  const [expandedTab, setExpandedTab] = useState<string | null>(null);

  const activeTab = controlledActive ?? internalActiveTab;
  const setActiveTab = (id: string) => {
    if (onTabChange) onTabChange(id);
    if (controlledActive === undefined) setInternalActiveTab(id);
  };

  const activeTabContent = tabs.find((tab) => tab.id === activeTab)?.content;

  return (
    <div>
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex gap-0.5 xl:gap-1 overflow-x-auto">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            const isExpanded = expandedTab === tab.id;
            
            return (
              <div
                key={tab.id}
                className="relative flex-shrink-0"
                onMouseEnter={() => setExpandedTab(tab.id)}
                onMouseLeave={() => setExpandedTab(null)}
              >
                <button
                  onClick={() => setActiveTab(tab.id)}
                  className={`group relative flex items-center gap-1.5 xl:gap-2 py-2.5 xl:py-3 px-2.5 xl:px-3 border-b-2 font-medium text-caption xl:text-body transition-all ${
                    isActive
                      ? "border-primary text-primary bg-primary/5"
                      : "border-transparent text-text-muted hover:text-text-primary hover:border-gray-300"
                  } ${isExpanded ? "rounded-t-lg" : ""}`}
                  title={tab.label}
                >
                  <span className="flex-shrink-0 w-4 h-4 xl:w-5 xl:h-5">{tab.icon}</span>
                  <span
                    className={`whitespace-nowrap transition-all duration-200 ${
                      isExpanded ? "opacity-100 max-w-xs ml-1" : "opacity-0 max-w-0 overflow-hidden ml-0"
                    }`}
                  >
                    {tab.label}
                  </span>
                  {/* Tooltip for collapsed state */}
                  {!isExpanded && (
                    <span className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-2 py-1 bg-gray-900 text-white text-caption rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                      {tab.label}
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </nav>
      </div>
      <div className="mt-4">{activeTabContent}</div>
    </div>
  );
}
