import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 4302,
    host: true, // Listen on all interfaces
    proxy: {
      '/api': {
        target: 'http://healthcare-api:8082',
        changeOrigin: true,
      }
    }
  }
})
