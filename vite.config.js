import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

// Build/watch only, no dev server (ADR 0006). Output names are fixed and
// referenced directly in trama.libraries.yml and trama.info.yml.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [tailwindcss()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: mode === 'development',
    cssCodeSplit: true,
    rolldownOptions: {
      input: {
        main: 'src/js/main.js',
        motion: 'src/js/motion.js',
        ckeditor: 'src/css/ckeditor.css',
      },
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: 'chunks/[name].js',
        assetFileNames: '[name][extname]',
      },
    },
  },
}));
