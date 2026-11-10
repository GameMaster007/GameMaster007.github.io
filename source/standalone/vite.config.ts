import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
export default defineConfig({ root: process.cwd(), base: './', plugins: [react()], publicDir: 'public', build: { assetsInlineLimit: process.env.INLINE_ASSETS ? 1e8 : 4096, outDir: 'out', emptyOutDir: true, rollupOptions: { input: path.resolve(process.cwd(), 'index.html') } } });
