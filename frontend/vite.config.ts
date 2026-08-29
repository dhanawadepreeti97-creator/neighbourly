import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,       // pin dev port — prevents accidental bump to 5174
    strictPort: false, // false = fall back to 5174 if 5173 is busy (backend CORS allows both)
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
