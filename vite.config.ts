import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// In dev, forward /api/* to the NestJS backend so there are no CORS issues.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});
