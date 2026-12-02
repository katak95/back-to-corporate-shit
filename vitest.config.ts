import { defineConfig } from 'vitest/config';
import { availableAssets } from './tools/available-assets';

export default defineConfig({
  plugins: [availableAssets()],
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
});
