import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import wails from '@wailsio/runtime/plugins/vite';

export default defineConfig({
  plugins: [react(), wails('./bindings')],
  server: {
    port: 5173,
    strictPort: true,
    proxy: { '/wails': { target: 'http://127.0.0.1:8080', ws: true } },
  },
});
