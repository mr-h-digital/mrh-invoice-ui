import { defineConfig } from '@playwright/test';
import process from 'node:process';

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:4173',
    launchOptions: executablePath ? { executablePath } : {},
    trace: 'retain-on-failure',
  },
});
