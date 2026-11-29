import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        popup: resolve(__dirname, 'index.html'),
        serviceWorker: resolve(__dirname, 'src/background/serviceWorker.ts')
      },
      output: {
        entryFileNames: (chunk) => {
          if (chunk.name === 'serviceWorker') {
            return 'src/background/serviceWorker.js';
          }
          return 'assets/[name]-[hash].js';
        }
      }
    }
  }
});
