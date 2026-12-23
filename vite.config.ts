/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // strictPort: fail loudly rather than silently drifting to another port.
  // cmdk is only reached through a lazy import; pre-bundle it so dev never reloads the page on first open.
  optimizeDeps: { include: ['cmdk'] },
  server: { port: 5180, strictPort: true },
  preview: { port: 5181, strictPort: true },
  test: { include: ['src/**/*.test.ts'] },
})
