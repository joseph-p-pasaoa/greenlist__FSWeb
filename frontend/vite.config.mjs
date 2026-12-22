import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const API = { target: 'http://localhost:11500', changeOrigin: true };
const apiPaths = ['/creators', '/resourcers', '/products', '/reclaims', '/materials', '/photos', '/search', '/images'];

export default defineConfig({
  plugins: [react()],
  server: {
    port: 12000,
    proxy: Object.fromEntries(apiPaths.map(path => [path, API]))
  },
  build: { outDir: 'build' },
  test: { environment: 'jsdom' }
});
