import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Static prerendering of every route is done after the build by
// scripts/prerender.mjs (React server renderer, no headless browser).
// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/',
})
