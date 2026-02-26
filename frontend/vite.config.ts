import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// on met en place un proxy pour relier le frontend avec notre backend
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})