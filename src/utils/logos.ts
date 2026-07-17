// Logo URLs for connected systems
// Priority: Local files in /public/logos/ > CDN URLs
// To use local files, place them in /public/logos/ with these names:
// - guidewire.png (for PAS/CorePAS)
// - adp.png
// - gusto.png
// - teams.png
// - gmail.svg
// - sharepoint.svg
// - outlook.svg

const LOGO_PATHS: Record<string, { local: string; cdn: string }> = {
  pas: {
    local: "/logos/guidewire.png",
    cdn: "https://logo.clearbit.com/guidewire.com",
  },
  corepas: {
    local: "/logos/guidewire.png",
    cdn: "https://logo.clearbit.com/guidewire.com",
  },
  adp: {
    local: "/logos/adp.png",
    cdn: "https://logo.clearbit.com/adp.com",
  },
  gusto: {
    local: "/logos/gusto.png",
    cdn: "https://logo.clearbit.com/gusto.com",
  },
  quickbooks: {
    local: "/logos/quickbooks.svg",
    cdn: "https://cdn.simpleicons.org/quickbooks/2CA01C",
  },
  teams: {
    local: "/logos/teams.png",
    cdn: "https://logo.clearbit.com/teams.microsoft.com",
  },
  zoom: {
    local: "/logos/zoom.svg",
    cdn: "https://st1.zoom.us/homepage/publish/primary/assets/images/zoom-logo-white.png",
  },
  gmeet: {
    local: "/logos/gmeet-color.png",
    cdn: "https://logo.clearbit.com/meet.google.com",
  },
  googlemeet: {
    local: "/logos/gmeet-color.png",
    cdn: "https://logo.clearbit.com/meet.google.com",
  },
  gmail: {
    local: "/logos/gmail.svg",
    cdn: "https://logo.clearbit.com/google.com",
  },
  sharepoint: {
    local: "/logos/sharepoint.svg",
    cdn: "https://logo.clearbit.com/microsoft.com",
  },
  outlook: {
    local: "/logos/outlook.svg",
    cdn: "https://logo.clearbit.com/microsoft.com",
  },
  // Pass Z — Builders Mutual brand mark; sourced directly from
  // buildersmutual.com/images/bmic-logo-main.svg
  bm: {
    local: "/logos/buildersmutual.svg",
    cdn: "https://www.buildersmutual.com/images/bmic-logo-main.svg",
  },
  buildersmutual: {
    local: "/logos/buildersmutual.svg",
    cdn: "https://www.buildersmutual.com/images/bmic-logo-main.svg",
  },
};

// Set to true to use local files from /public/logos/, false to use CDN
const USE_LOCAL_LOGOS = true;

export const getSystemLogo = (systemName: string): string => {
  const normalizedName = systemName.toLowerCase();
  const logoConfig = LOGO_PATHS[normalizedName] || 
    (normalizedName.includes("pas") ? LOGO_PATHS.pas : null);
  
  if (!logoConfig) {
    return "";
  }
  
  // Use local files if available, otherwise use CDN
  return USE_LOCAL_LOGOS ? logoConfig.local : logoConfig.cdn;
};
