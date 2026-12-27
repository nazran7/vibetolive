import { getAllSEOPageSlugs } from '@/lib/seoPagesData';
import { getAllPosts } from '@/lib/blog';
import { DEFAULT_LOCALE, SUPPORTED_LOCALES, SITE_URL, getAbsoluteUrl, getAlternateLanguages } from '@/lib/seo/site';

const STATIC_PATHS = ['/', '/about', '/services', '/case-studies'];
// Dates reflect substantive published content changes, not build time.
const ENGLISH_UPDATES = {
	'/': '2026-12-22',
	'/production-readiness-checklist': '2026-12-27',
	'/ai-prototype-to-production': '2026-12-27',
	'/ai-app-security-audit': '2026-12-27',
	'/from-lovable-to-production': '2026-12-22',
	'/is-lovable-production-ready': '2026-12-22',
	'/case-studies': '2026-12-17',
	'/freelancer-to-finish-vibe-coded-app': '2026-12-17',
	'/vibe-coded-app-to-production': '2026-12-27',
};

function escapeXml(value) {
	return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');
}

function entry(path, locale) {
	return {
		url: getAbsoluteUrl(path, locale),
		lastModified: locale === DEFAULT_LOCALE ? ENGLISH_UPDATES[path] : undefined,
		languages: getAlternateLanguages(path),
	};
}

export function sitemapEntries(english) {
	const locales = english ? [DEFAULT_LOCALE] : SUPPORTED_LOCALES.filter((locale) => locale !== DEFAULT_LOCALE);
	const paths = [...STATIC_PATHS, ...getAllSEOPageSlugs().map((slug) => `/${slug}`)];
	const localized = paths.flatMap((path) => locales.map((locale) => entry(path, locale)));
	return english ? [
		...localized,
		{ url: getAbsoluteUrl('/blog') },
		...getAllPosts().map((post) => ({ url: getAbsoluteUrl(`/blog/${post.slug}`), lastModified: new Date(post.updatedAt || post.publishedAt).toISOString() })),
	] : localized;
}

const declaration = '<?xml version="1.0" encoding="UTF-8"?>';
const namespace = 'http://www.sitemaps.org/schemas/sitemap/0.9';

export function renderSitemap(english) {
	const urls = sitemapEntries(english).map(({ url, lastModified, languages }) => {
		const alternates = Object.entries(languages || {}).map(([lang, href]) => `<xhtml:link rel="alternate" hreflang="${escapeXml(lang)}" href="${escapeXml(href)}"/>`).join('');
		return `<url><loc>${escapeXml(url)}</loc>${lastModified ? `<lastmod>${escapeXml(lastModified)}</lastmod>` : ''}${alternates}</url>`;
	});
	return `${declaration}\n<urlset xmlns="${namespace}" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>`;
}

export function renderSitemapIndex() {
	return `${declaration}\n<sitemapindex xmlns="${namespace}">\n${['sitemap-en.xml', 'sitemap-localized.xml'].map((name) => `<sitemap><loc>${SITE_URL}/${name}</loc></sitemap>`).join('\n')}\n</sitemapindex>`;
}

export function xmlResponse(xml) {
	return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
