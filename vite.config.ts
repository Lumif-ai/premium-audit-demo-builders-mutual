import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  // Served from a GitHub Pages project subpath. asset() + HashRouter rely on this.
  base: '/premium-audit-demo-builders-mutual/',
  plugins: [react()],
})
