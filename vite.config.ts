import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative base so dist works at /, /black-rose-kit/, /br-kit/, etc.
  base: './',
  plugins: [react()],
})
