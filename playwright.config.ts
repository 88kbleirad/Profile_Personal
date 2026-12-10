import { defineConfig } from "@playwright/test";

// The contact E2E boots its own Vite dev server inside the test process
// (tests/e2e/contact.spec.ts), so there is no webServer here — and only one
// worker, since the server binds a fixed port.
export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  workers: 1,
  reporter: [["list"]],
});
