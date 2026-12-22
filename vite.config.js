import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Keep the development origin aligned with the backend MOBILE_DEV_ORIGINS
  // entry used for phone testing.
  server: { host: true, port: 5176 },
  build: { sourcemap: true }
});
