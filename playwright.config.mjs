import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
	testDir: './tests/e2e',
	fullyParallel: true,
	workers: 2,
	use: { baseURL: process.env.TEST_BASE_URL || 'http://localhost:3210', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
	projects: [
		{ name: 'desktop', use: { ...devices['Desktop Chrome'] } },
		{ name: 'mobile', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium' } },
	],
	webServer: process.env.TEST_BASE_URL ? undefined : { command: 'npm run start -- --port 3210', url: 'http://localhost:3210', reuseExistingServer: false, timeout: 60_000 },
});
