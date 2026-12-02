import { defineConfig } from 'vite';
import { availableAssets } from './tools/available-assets';

export default defineConfig({
  base: './',
  plugins: [availableAssets()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      output: { manualChunks: { phaser: ['phaser'] } },
    },
  },
  server: { host: true },
});
