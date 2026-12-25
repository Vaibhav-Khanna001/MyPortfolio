/// <reference types="vitest/config" />
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The résumé link carries its PDF's fingerprint, so replacing the file changes the link and browsers can't reuse an old copy.
const resume = readFileSync(new URL('./public/vaibhav-khanna-resume.pdf', import.meta.url))
process.env.VITE_RESUME_VERSION = createHash('sha256').update(resume).digest('hex').slice(0, 8)

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // strictPort: fail loudly rather than silently drifting to another port.
  // cmdk is only reached through a lazy import; pre-bundle it so dev never reloads the page on first open.
  optimizeDeps: { include: ['cmdk'] },
  server: { port: 5180, strictPort: true },
  preview: { port: 5181, strictPort: true },
  test: { include: ['src/**/*.test.ts'] },
})
