import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

// Unique id per build: the page compares it with the deployed version.json to reload on new deploys
const buildId = String(Date.now());

// https://vite.dev/config/
export default defineConfig({
  base: '/AoC/',
  define: { 'import.meta.env.VITE_BUILD_ID': JSON.stringify(buildId) },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'build-version',
      apply: 'build',
      generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: 'version.json',
          source: JSON.stringify({ buildId })
        });
      }
    }
  ],
  resolve: {
    alias: {
      '@aoc/utils': path.resolve(__dirname, '../utils'),
      '@aoc/2025': path.resolve(__dirname, '../2025')
    }
  }
});
