import { defineConfig } from "@playwright/test";

// Default: the local production build (run `npm run build` first). To test a deployed site instead,
// set BASE_URL, e.g. BASE_URL=https://hudyat.online. The tests only read; they never write data.
const baseURL = process.env.BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./e2e",
  workers: 1, // several Chromes at once run an 8 GB laptop out of memory and cause false timeouts
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: "list",
  use: {
    baseURL,
    channel: "chrome", // the installed Chrome, so no separate browser download
    screenshot: "only-on-failure",
  },
  webServer: process.env.BASE_URL
    ? undefined
    : { command: "npm run start", url: baseURL, reuseExistingServer: true },
});
