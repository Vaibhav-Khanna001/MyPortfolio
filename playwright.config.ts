import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  // The dev server runs StrictMode, which double-mounts effects; production builds hide that class of bug.
  webServer: { command: "VITE_STATUS_URL=/__status npx vite --port 5190 --strictPort --bypass-lock", url: "http://localhost:5190", reuseExistingServer: false },
  use: { baseURL: "http://localhost:5190" },
  // Playwright's bundled headless Chromium (already cached locally). Driving the installed
  // Google Chrome was SIGKILLed at launch on this machine.
  projects: [{ name: "chromium", use: { browserName: "chromium" } }],
});
