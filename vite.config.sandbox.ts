import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    outDir: resolve(__dirname, 'dist_firefox'), // same output as main build
    emptyOutDir: false, // don’t erase other files
    rollupOptions: {
      input: {
        sandbox_script: resolve(__dirname, 'src/pages/sandbox/sandbox.ts'),
      },
      output: {
        format: 'iife', // 🚨 Needed to avoid import/export errors
        entryFileNames: 'src/pages/sandbox/sandbox.bundle.js',
      },
    },
  },
});
