// Prefix a public-folder path with Vite's base URL so assets resolve correctly
// whether the app is served from the domain root (base "/") or a GitHub Pages
// subpath (base "/<repo>/"). Safe at root: BASE_URL is "/" there.
export const asset = (path: string): string =>
  `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
