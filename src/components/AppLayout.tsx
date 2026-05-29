import { useState } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { asset } from "../utils/asset";

interface NavItem {
  path: string;
  label: string;
  icon: React.ReactNode;
}

export default function AppLayout() {
  const location = useLocation();
  const [expandedNav, setExpandedNav] = useState<string | null>(null);

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + "/");
  };

  const navItems: NavItem[] = [
    {
      path: "/dashboard",
      label: "Dashboard",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
    },
    {
      path: "/audit-queue",
      label: "Audit Queue",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      ),
    },
    {
      path: "/analytics",
      label: "Analytics",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-background-canvas">
      {/* Top Navigation */}
      <nav className="bg-background-nav border-b border-gray-800">
        <div className="max-w-container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-5">
            <img
              src={asset("lumifai-logo.png")}
              alt="Lumif.ai"
              className="h-8 object-contain"
            />
            <div className="text-[10px] uppercase tracking-wider text-text-label">for</div>
            <img
              src={asset("logos/buildersmutual.svg")}
              alt="Builders Mutual"
              className="h-7 object-contain bg-white rounded px-2 py-1"
            />
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-body text-white font-medium">Jane Doe</p>
              <p className="text-caption text-text-label">Audit Manager</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-semibold text-body">
              JD
            </div>
          </div>
        </div>
      </nav>

      <div className="flex">
        {/* Sidebar Navigation - Icon-based with floating expansion */}
        <aside className="relative w-16 bg-white border-r border-gray-200 min-h-[calc(100vh-73px)]">
          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const active = isActive(item.path);
              const expanded = expandedNav === item.path;

              return (
                <div
                  key={item.path}
                  className="relative"
                  onMouseEnter={() => setExpandedNav(item.path)}
                  onMouseLeave={() => setExpandedNav(null)}
                >
                  <Link
                    to={item.path}
                    className={`group relative flex items-center justify-center px-3 py-2.5 rounded-lg text-body font-medium transition-all ${
                      active
                        ? "bg-primary/10 text-primary"
                        : "text-text-primary hover:bg-gray-50"
                    }`}
                    title={item.label}
                  >
                    <span className="flex-shrink-0 w-5 h-5">{item.icon}</span>
                    {/* Floating expanded label */}
                    <div
                      className={`absolute left-full ml-3 px-3 py-2 bg-gray-900 text-white text-body rounded-lg shadow-xl whitespace-nowrap z-50 pointer-events-none transition-all duration-200 ${
                        expanded
                          ? "opacity-100 translate-x-0 visible"
                          : "opacity-0 -translate-x-1 invisible"
                      }`}
                    >
                      {item.label}
                      {/* Arrow pointing to icon */}
                      <span className="absolute right-full top-1/2 -translate-y-1/2 w-0 h-0 border-t-[6px] border-t-transparent border-r-[6px] border-r-gray-900 border-b-[6px] border-b-transparent"></span>
                    </div>
                  </Link>
                </div>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 max-w-content mx-auto w-full p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
