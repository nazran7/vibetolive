import { getAllSEOPageSlugs, getSEOPageBySlug } from '@/lib/seoPagesData';
import { defaultLocale } from '@/lib/i18n';
import { getHrefForLocale, normalizeLocale } from '@/lib/seo/site';

const overview = [
	'ai-prototype-to-production',
	'production-readiness-checklist',
	'ai-app-security-audit',
	'from-lovable-to-production',
	'freelancer-to-finish-vibe-coded-app',
	'vibe-coded-app-to-production',
	'is-lovable-production-ready',
	'from-bolt-to-production',
];

// Order each group by what a founder would need next. Keep targets localizable.
const launch = ['ai-prototype-to-production', 'ai-app-security-audit', 'prototype-deployment-service', 'freelancer-to-finish-vibe-coded-app'];
const operations = ['prototype-deployment-service', 'ai-app-cicd-setup', 'monitoring-for-ai-apps'];
const access = ['ai-app-security-audit', 'ai-app-builder-with-backend', 'production-readiness-checklist', 'freelancer-to-finish-vibe-coded-app', 'ai-prototype-to-production'];
const platformPairs = [
	['from-bolt-to-production', 'migrate-from-bolt-to-aws'],
	['from-replit-to-production', 'replit-apps-production-problems'],
	['from-lovable-to-production', 'is-lovable-production-ready'],
	['from-v0-to-production', 'from-v0-to-production-reality'],
];

function relatedSlugs(slug) {
	if (!slug) return overview;
	const pair = platformPairs.find((group) => group.includes(slug));
	if (pair) return pair[0] === slug ? launch : [pair[0], ...launch];
	if (operations.includes(slug)) return [...operations, 'ai-app-security-audit', 'ai-prototype-to-production'];
	if (['security-risks-ai-generated-code', 'your-first-paying-user-will-break-your-app', 'ai-app-builder-with-backend'].includes(slug)) return access;
	if (slug === 'should-you-rewrite-ai-code') return ['freelancer-to-finish-vibe-coded-app', 'ai-prototype-to-production', ...operations];
	if (slug === 'production-readiness-checklist') return [...launch, 'monitoring-for-ai-apps', 'ai-app-cicd-setup'];
	if (launch.includes(slug)) return [...launch, 'ai-app-builder-with-backend'];
	return ['production-readiness-checklist', ...launch, 'ai-app-builder-with-backend'];
}

export default function RelatedGuides({ langName = defaultLocale, currentSlug, limit = 8 }) {
	const locale = normalizeLocale(langName);
	const allSlugs = getAllSEOPageSlugs();
	const orderedSlugs = relatedSlugs(currentSlug).filter((slug) => slug !== currentSlug && allSlugs.includes(slug));

	const guides = orderedSlugs.slice(0, limit).map((slug) => {
		const page = getSEOPageBySlug(slug, locale) || getSEOPageBySlug(slug, defaultLocale);
		return {
			slug,
			title: page?.metaTitle?.replace(/\s*\|.*$/, '') || slug.replaceAll('-', ' '),
			description: page?.metaDescription || page?.heroSubtitle || '',
		};
	});

	return (
		<section className='relative py-10 md:py-16' aria-labelledby='related-guides-heading'>
			<div className='relative z-10 mx-auto flex w-full md:w-10/12 flex-col gap-5'>
				<div className='flex flex-col gap-3 md:items-center md:text-center'>
					<p className='text-sm font-semibold uppercase tracking-wide text-primary'>Production guides</p>
					<h2 id='related-guides-heading' className='text-3xl md:text-5xl font-bold'>
						{currentSlug ? 'Related launch resources' : 'From AI tool to production'}
					</h2>
					{!currentSlug && <p className='max-w-3xl text-lg text-base-content/75'>
						Explore focused guides for turning AI-built apps from Lovable, V0, Bolt, Cursor, Replit, ChatGPT, Claude, Windsurf, and Base44 into production-ready software.
					</p>}
				</div>
				<div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
					{guides.map((guide) => (
						<a
							key={guide.slug}
							href={getHrefForLocale(`/${guide.slug}`, locale)}
							className='group rounded-lg border border-base-content/10 bg-base-100 p-5 transition hover:border-primary hover:bg-base-200'
						>
							<h3 className='mb-2 text-xl font-semibold group-hover:text-primary'>{guide.title}</h3>
							<p className='line-clamp-3 text-base-content/70'>{guide.description}</p>
						</a>
					))}
				</div>
			</div>
		</section>
	);
}
