import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { offline } from './tools/offline.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), offline()],
})
