import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://legendary-giggle-p7rj9wv56pp4f5gr-8000.app.github.dev/',
        changeOrigin: true,
        secure: false,
      }
    }
  }
});