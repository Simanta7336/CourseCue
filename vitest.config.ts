import { defineConfig } from 'vitest/config';
import { resolve } from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts', 'packages/**/*.test.ts', 'apps/**/*.test.ts']
  },
  resolve: {
    alias: {
      '@coursecue/shared': resolve(__dirname, 'packages/shared/src/index.ts'),
      '@': resolve(__dirname, 'apps/web')
    }
  }
});
