import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Configuration sans proxy - le frontend appelle directement le backend
// L'auth actuelle utilise des JWT envoyés dans Authorization: Bearer <token>
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
})
