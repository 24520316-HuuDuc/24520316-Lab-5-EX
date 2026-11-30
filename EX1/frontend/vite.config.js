import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Gọi /api/... từ FE sẽ được proxy sang backend Express 5 -> không lo CORS khi dev
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
});
