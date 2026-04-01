import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Configuration sans proxy - le frontend appelle directement le backend
// Cela permet aux cookies HttpOnly de fonctionner correctement
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
})
