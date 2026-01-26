# Logo Files

This directory should contain logo files for the connected systems:

- `guidewire.svg` - Guidewire logo (used for PAS/CorePAS)
- `adp.svg` - ADP logo
- `gusto.svg` - Gusto logo
- `teams.svg` - Microsoft Teams logo

## How to add logos:

1. Download the official logos from each company's brand resources:
   - **Guidewire**: https://www.guidewire.com (brand/media resources)
   - **ADP**: https://www.adp.com (brand/media resources)
   - **Gusto**: https://gusto.com (brand/media resources)
   - **Microsoft Teams**: https://www.microsoft.com/en-us/microsoft-teams/logos

2. Save the logo files in this directory with the names listed above

3. Update `src/utils/logos.ts` and set `USE_LOCAL_LOGOS = true`

## Current Implementation

The app currently uses CDN URLs (clearbit.com) as a fallback. If you want to use local files instead, set `USE_LOCAL_LOGOS = true` in `src/utils/logos.ts`.
