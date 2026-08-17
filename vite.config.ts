import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
  ],
  resolve: {
    alias: {
      // import.meta.dirname, not __dirname — this file is an ES module, and
      // Vite's native config loader does not provide the CommonJS globals.
      '@': resolve(import.meta.dirname, 'src'),
    },
  },
})
