import { test, expect } from '@playwright/test';

const canonical = 'https://www.vibetolive.dev';

test('public canonical redirects prevent duplicate internal and blog routes', async ({ request }) => {
	const redirects = [
		['/__seo__/en/production-readiness-checklist', '/production-readiness-checklist'],
		['/__seo__/zh/from-lovable-to-production', '/zh/from-lovable-to-production'],
		['/__seo__/ai-app-security-audit', '/ai-app-security-audit'],
		['/en/production-readiness-checklist', '/production-readiness-checklist'],
		['/zh/blog/from-lovable-to-production', '/blog/from-lovable-to-production'],
		['/fr/production-review?from=assessment', '/production-review?from=assessment'],
		['/blog/ai-app-audit-checklist-security-payment-launch-risks', '/blog/founders-30-minute-checklist-auditing-ai-built-app'],
		['/blog/audit-your-ai-app-in-30-minutes', '/blog/founders-30-minute-checklist-auditing-ai-built-app'],
	];
	for (const [from, to] of redirects) {
		const response = await request.get(from, { maxRedirects: 0 });
		expect(response.status(), from).toBe(308);
		expect(new URL(response.headers().location, response.url()).pathname + new URL(response.headers().location, response.url()).search, from).toBe(to);
		const destination = await request.get(to, { maxRedirects: 0 });
		expect(destination.status(), to).toBe(200);
	}
});

test('sitemap index separates English and localized canonical URLs', async ({ request, page }) => {
	const index = await request.get('/sitemap.xml');
	expect(index.ok()).toBeTruthy();
	expect(index.headers()['content-type']).toContain('application/xml');
	expect(await index.text()).toContain(`<loc>${canonical}/sitemap-en.xml</loc>`);
	const data = {};
	for (const path of ['/sitemap-en.xml', '/sitemap-localized.xml']) {
		const response = await request.get(path);
		expect(response.ok()).toBeTruthy();
		const xml = await response.text();
		data[path] = await page.evaluate((xml) => {
			const doc = new DOMParser().parseFromString(xml, 'application/xml');
			return { errors: doc.getElementsByTagName('parsererror').length, urls: Array.from(doc.getElementsByTagName('loc'), (x) => x.textContent), alternateCount: doc.getElementsByTagNameNS('http://www.w3.org/1999/xhtml', 'link').length };
		}, xml);
		expect(data[path].errors).toBe(0);
		expect(data[path].alternateCount).toBeGreaterThan(0);
	}
	const en = data['/sitemap-en.xml'].urls;
	const localized = data['/sitemap-localized.xml'].urls;
	expect(en).toContain(`${canonical}/production-readiness-checklist`);
	expect(en).toContain(`${canonical}/blog/lovable-supabase-security-audit`);
	expect(en).not.toContain(`${canonical}/blog/audit-your-ai-app-in-30-minutes`);
	expect(en).not.toContain(`${canonical}/blog/ai-app-audit-checklist-security-payment-launch-risks`);
	expect(en).not.toContain(`${canonical}/production-review`);
	expect(localized).toContain(`${canonical}/zh/production-readiness-checklist`);
	expect(localized).toHaveLength(186);
	expect(new Set([...en, ...localized]).size).toBe(en.length + localized.length);
	expect(en.every((url) => !/^\/(zh|ja|ar|es|ru|fr)(\/|$)/.test(new URL(url).pathname))).toBeTruthy();
	expect(localized.every((url) => /^\/(zh|ja|ar|es|ru|fr)(\/|$)/.test(new URL(url).pathname))).toBeTruthy();
});

test('checklist metadata and content render without JavaScript, translations keep canonical alternates', async ({ browser, baseURL }) => {
	const context = await browser.newContext({ javaScriptEnabled: false });
	try {
		const page = await context.newPage();
		await page.goto(`${baseURL}/production-readiness-checklist`);
		await expect(page).toHaveTitle(/Production Readiness Checklist for AI Apps \| Free Assessment/);
		await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `${canonical}/production-readiness-checklist`);
		await expect(page.locator('h1')).toHaveCount(1);
		await expect(page.locator('#checklist article')).toHaveCount(16);
		await expect(page.getByRole('heading', { name: 'Production readiness assessment', exact: true })).toBeVisible();
		const structuredData = (await page.locator('script[type="application/ld+json"]').allTextContents()).flatMap((value) => JSON.parse(value));
		expect(structuredData.filter((item) => item['@type'] === 'WebApplication')).toHaveLength(1);
		await expect(page.locator('link[hreflang="zh"]')).toHaveAttribute('href', `${canonical}/zh/production-readiness-checklist`);
		await expect(page.locator('header a[hreflang="zh"]')).toHaveAttribute('href', '/zh/production-readiness-checklist');
		await expect(page.locator('header a[href*="__seo__"]')).toHaveCount(0);
		await page.goto(`${baseURL}/zh/production-readiness-checklist`);
		await expect(page.locator('header a[hreflang="en"]')).toHaveAttribute('href', '/production-readiness-checklist');
		await expect(page.locator('header a[hreflang="fr"]')).toHaveAttribute('href', '/fr/production-readiness-checklist');
		await expect(page.locator('header a[aria-current="page"][hreflang="zh"]')).toHaveCount(1);
		await expect(page.locator('html')).toHaveAttribute('lang', 'zh');
		await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `${canonical}/zh/production-readiness-checklist`);
		await expect(page.locator('link[hreflang="en"]')).toHaveAttribute('href', `${canonical}/production-readiness-checklist`);
	} finally { await context.close(); }
});

test('editorial links connect a founder audit with the launch service and review', async ({ page }) => {
	await page.route('https://www.googletagmanager.com/**', (route) => route.abort());
	await page.goto('/blog/founders-30-minute-checklist-auditing-ai-built-app');
	await expect(page.locator('header a[hreflang]')).toHaveCount(0);
	await expect(page.locator('article p a[href="/ai-app-security-audit"]')).toHaveCount(1);
	await page.locator('article p a[href="/ai-prototype-to-production"]').click();
	await expect(page).toHaveURL(/\/ai-prototype-to-production$/);
	await expect(page.locator('main a[href="/production-review?from=prototype"]').first()).toBeVisible();
	await expect(page.locator('main')).toContainText('Excel uploads');
	await expect(page.locator('header a[hreflang="es"]')).toHaveAttribute('href', '/es/ai-prototype-to-production');
});

test('related links match the platform and stay in the selected locale', async ({ page }) => {
	await page.goto('/es/migrate-from-bolt-to-aws');
	const section = page.locator('section[aria-labelledby="related-guides-heading"]');
	await expect(section.locator('a').first()).toHaveAttribute('href', '/es/from-bolt-to-production');
	await expect(section.locator('a[href="/es/migrate-from-bolt-to-aws"]')).toHaveCount(0);
	await expect(page.locator('a[href="#"]')).toHaveCount(0);
	await expect(section.locator('a:not([href^="/es/"])')).toHaveCount(0);
	await page.goto('/production-readiness-checklist');
	await expect(page.locator('main p a[href="/ai-prototype-to-production"]')).toHaveCount(1);
});

test('Lovable guide publishes article metadata and links to the assessment and service', async ({ page }) => {
	await page.goto('/blog/lovable-supabase-security-audit');
	await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `${canonical}/blog/lovable-supabase-security-audit`);
	const data = (await page.locator('script[type="application/ld+json"]').allTextContents()).flatMap((value) => JSON.parse(value));
	const article = data.find((item) => item['@type'] === 'BlogPosting');
	expect(article.headline).toContain('Lovable Supabase Security Audit');
	expect(article.image).toBe(`${canonical}/blog/lovable-supabase-security-audit/cover.jpg`);
	await expect(page.locator('article a[href="/production-readiness-checklist#assessment"]')).toHaveCount(1);
	await expect(page.locator('article a[href="/from-lovable-to-production"]')).toHaveCount(1);
	await expect(page.locator('article table')).toBeVisible();
	const bounds = await page.evaluate(() => ({ page: document.documentElement.scrollWidth, viewport: document.documentElement.clientWidth }));
	expect(bounds.page).toBeLessThanOrEqual(bounds.viewport + 1);
});
