import { test, expect } from '@playwright/test';
import { ASSESSMENT_SECTIONS, ASSESSMENT_STORAGE_KEY, ASSESSMENT_URL } from '../../lib/readinessAssessment.mjs';

test.beforeEach(async ({ page }) => {
	// Test local event emission without writing analytics or real lead submissions.
	await page.route('https://www.googletagmanager.com/**', (route) => route.abort());
	await page.route('https://www.google-analytics.com/**', (route) => route.abort());
});

async function chooseSection(page, step, answers = {}) {
	for (const q of ASSESSMENT_SECTIONS[step].questions) {
		await page.locator(`input[name="readiness-${q.id}"][value="${answers[q.id] || 'pass'}"]`).check();
	}
	await page.getByRole('button', { name: step === 3 ? 'View report' : 'Continue', exact: true }).click();
}

test('assessment, persistence, report, download, review handoff and reset', async ({ page }) => {
	const errors = [];
	page.on('pageerror', (error) => errors.push(error.message));
	await page.goto('/production-readiness-checklist#assessment');
	await expect(page.getByRole('heading', { name: 'Production Readiness Checklist for AI Apps' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Continue', exact: true })).toBeDisabled();
	await expect(page.locator('input[name="readiness-secrets"][value="na"]')).toHaveCount(0);
	await chooseSection(page, 0, { auth: 'na', ownership: 'unknown' });
	await expect(page.getByRole('heading', { name: 'Product & payments' })).toBeVisible();
	await page.reload();
	await expect(page.getByRole('heading', { name: 'Product & payments' })).toBeVisible();
	await page.getByRole('button', { name: 'Back', exact: true }).click();
	await expect(page.locator('input[name="readiness-ownership"][value="unknown"]')).toBeChecked();
	await page.getByRole('button', { name: 'Continue', exact: true }).click();
	await chooseSection(page, 1, { billing: 'fail' });
	await chooseSection(page, 2, { monitoring: 'unknown' });
	await chooseSection(page, 3);
	await expect(page.getByRole('heading', { name: 'Your readiness report' })).toBeVisible();
	await expect(page.getByText('82%', { exact: true })).toBeVisible();
	await expect(page.locator('#assessment').getByText('Launch blockers found', { exact: true })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Resolve before launch (2)' })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Other follow-up (1)' })).toBeVisible();
	const firstEvents = await page.evaluate(() => (window.dataLayer || []).filter((entry) => entry[0] === 'event').map((entry) => [...entry]));
	expect(firstEvents.filter((entry) => entry[1] === 'readiness_complete')).toEqual([['event', 'readiness_complete']]);
	const downloadPromise = page.waitForEvent('download');
	await page.getByRole('button', { name: 'Download report' }).click();
	const download = await downloadPromise;
	expect(download.suggestedFilename()).toBe('vibetolive-production-readiness-report.txt');
	const contents = await download.createReadStream();
	let report = '';
	for await (const chunk of contents) report += chunk.toString();
	expect(report).toContain('82% of applicable checks verified (14/17)');
	expect(report).toContain('Payment and paywall enforcement (Needs work)');
	await page.reload();
	await expect(page.getByRole('heading', { name: 'Your readiness report' })).toBeVisible();
	const events = await page.evaluate(() => (window.dataLayer || []).filter((entry) => entry[0] === 'event').map((entry) => [...entry]));
	expect(events.filter((entry) => entry[1] === 'readiness_complete')).toHaveLength(0);
	await page.route('https://tally.so/embed/**', (route) => route.fulfill({ status: 200, contentType: 'text/html', body: `<html><body>Test questionnaire<button onclick="parent.postMessage(JSON.stringify({event:'Tally.FormSubmitted',payload:{formId:'mVry2j',fields:[]}}),'*')">Test submit event</button><script>parent.postMessage(JSON.stringify({event:'Tally.FormLoaded',payload:{formId:'mVry2j'}}),'*')</script></body></html>` }));
	await page.getByRole('link', { name: 'Request a production review', exact: true }).first().click();
	await expect(page).toHaveURL(/\/production-review\?from=assessment$/);
	await expect(page.getByRole('heading', { name: 'Bring your readiness report' })).toBeVisible();
	await page.getByRole('button', { name: 'View report' }).click();
	await expect(page.getByRole('textbox', { name: 'Assessment report' })).toHaveValue(/Payment and paywall enforcement \(Needs work\)/);
	await expect(page.locator('iframe[title="Production review questionnaire"]')).toHaveCount(1);
	await expect.poll(() => page.evaluate(() => (window.dataLayer || []).filter((entry) => entry[1] === 'production_review_form_view').length)).toBe(1);
	const submit = page.frameLocator('iframe[title="Production review questionnaire"]').getByRole('button', { name: 'Test submit event' });
	await submit.click();
	await submit.click();
	await expect.poll(() => page.evaluate(() => (window.dataLayer || []).filter((entry) => entry[1] === 'generate_lead').map((entry) => entry[2]))).toEqual([{ review_source_path: '/production-readiness-checklist', review_landing_path: '/production-readiness-checklist' }]);
	await page.goBack();
	await expect(page.getByRole('heading', { name: 'Your readiness report' })).toBeVisible();
	await page.getByRole('button', { name: 'Edit answers' }).click();
	await expect(page.locator('input[name="readiness-ownership"][value="unknown"]')).toBeChecked();
	await page.getByRole('button', { name: 'Reset', exact: true }).click();
	await page.getByRole('button', { name: 'Clear', exact: true }).click();
	await expect(page.getByRole('button', { name: 'Continue', exact: true })).toBeDisabled();
	await expect.poll(() => page.evaluate((key) => localStorage.getItem(key), ASSESSMENT_STORAGE_KEY)).toBeNull();
	expect(errors).toEqual([]);
});

test('share link contains no answers, quiz remains usable at viewport width', async ({ page, context }) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	await page.goto('/production-readiness-checklist');
	await page.locator('input[name="readiness-auth"][value="fail"]').check();
	await page.getByRole('button', { name: 'Share tool' }).click();
	await expect(page.getByRole('status')).toHaveText('Public assessment link copied.');
	expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(ASSESSMENT_URL);
	const viewport = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scroll: document.querySelector('#assessment').scrollWidth, tool: document.querySelector('#assessment').clientWidth }));
	expect(viewport.scroll).toBeLessThanOrEqual(viewport.tool + 1);
	expect(viewport.tool).toBeLessThanOrEqual(viewport.width);
	const emitted = await page.evaluate(() => (window.dataLayer || []).filter((entry) => entry[0] === 'event').map((entry) => [...entry]));
	expect(emitted).toContainEqual(['event', 'readiness_start']);
	expect(emitted).toContainEqual(['event', 'readiness_share']);
	expect(await page.evaluate(() => { const entries = window.dataLayer || []; return entries.findIndex((entry) => entry[0] === 'config') < entries.findIndex((entry) => entry[1] === 'readiness_start'); })).toBe(true);
});
