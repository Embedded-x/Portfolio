import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * GitHub Pages base path:
 * - Use '/<repo-name>/' when deploying to a project repository (e.g. '/Portfolio/').
 * - Use '/' if your repository is named <username>.github.io.
 */
const BASE_PATH = '/Portfolio/';

export default defineConfig({
  base: BASE_PATH,
  plugins: [react()],
  define: {
    __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)),
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'motion-vendor': ['framer-motion'],
        },
      },
    },
  },
});
