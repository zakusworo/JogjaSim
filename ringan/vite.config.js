import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const di = p => fileURLToPath(new URL(p, import.meta.url));
/** The light engine is a page of its own; the original JakSim engine keeps the configuration in the project root. */
export default defineConfig({
  root: di('.'), base: './', publicDir: di('./public'), build: { outDir: di('../dist-ringan'), emptyOutDir: true, target: 'es2022', chunkSizeWarningLimit: 900 },
  server: { host: '127.0.0.1', port: 8099, strictPort: true, fs: { allow: [di('..')] } }, preview: { host: '127.0.0.1', port: 8099, strictPort: true },
});
