import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import drupalStrings from './vite.drupal-strings.js';

// Build/watch only, no dev server (ADR 0006). Output names are fixed and
// referenced directly in trama.libraries.yml and trama.info.yml.
// Chunks (dynamic imports) are not in libraries.yml: they are loaded by a
// relative import without Drupal's version query, so their name carries a
// hash, otherwise browsers would keep an old chunk after a deploy.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [tailwindcss(), drupalStrings()],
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
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: '[name][extname]',
        // Drupal reads Drupal.t() calls from the built files: the name
        // `Drupal` must survive (see vite.drupal-strings.js).
        minify: { mangle: { reserved: ['Drupal'] } },
      },
    },
  },
}));
