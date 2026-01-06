import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3050,
    host: true
  },
  define: {
    // Make Buffer available globally
    global: 'globalThis',
  },
  resolve: {
    alias: {
      // Polyfill Buffer for browser
      buffer: 'buffer',
    },
  },
  optimizeDeps: {
    include: [
      'deck.gl',
      '@deck.gl/core',
      '@deck.gl/layers',
      '@deck.gl/geo-layers',
      '@deck.gl/react',
      '@loaders.gl/core',
      '@loaders.gl/parquet',
      'buffer',
      'wkx'
    ],
    esbuildOptions: {
      // Define global for Node.js polyfills
      define: {
        global: 'globalThis',
      },
    },
  },
  build: {
    commonjsOptions: {
      transformMixedEsModules: true,
    },
  },
});

