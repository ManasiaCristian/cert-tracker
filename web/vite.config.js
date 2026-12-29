import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The page runs on port 5173 and passes every /api call on to the server.
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': process.env.API_URL ?? 'http://localhost:3000' } },
});
