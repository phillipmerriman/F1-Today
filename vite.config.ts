import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Relative asset paths, so the build works from any sub-path
  // (e.g. GitHub Pages at /F1-Today/) as well as a domain root.
  base: './',
  server: { host: true },
  preview: { host: true },
  test: { environment: 'node' },
});
