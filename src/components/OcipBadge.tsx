interface OcipBadgeProps {
  projectName?: string;
}

// Small pill rendered next to the Workbench header when an audit is part of an OCIP project.
// Tooltip on hover reveals the project name. Tufte-friendly: minimal ink, high signal.
export default function OcipBadge({ projectName }: OcipBadgeProps) {
  const tooltip = projectName
    ? `Owner Controlled Insurance Program — ${projectName}`
    : "Owner Controlled Insurance Program";
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100 text-[11px] font-medium uppercase tracking-wider align-middle"
      title={tooltip}
    >
      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
      </svg>
      <span>OCIP</span>
      {projectName && (
        <span className="hidden md:inline normal-case font-normal text-blue-900/70 truncate max-w-[280px]">
          · {projectName}
        </span>
      )}
    </span>
  );
}
