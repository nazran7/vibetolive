import Hero from '@/components/seo/hero';
import Feature from '@/components/seo/feature';
import SeoPricing from '@/components/seo/pricing';
import Testimonial from '@/components/home/testimonial';
import Faq from '@/components/seo/faq';
import Cta from '@/components/home/cta';
import { FAQList } from '@/lib/faqsList';
import RelatedGuides from '@/components/seo/relatedGuides';
import JsonLd from '@/components/seo/jsonLd';
import { breadcrumbSchema, compactJsonLd, faqSchema, serviceSchema, readinessAssessmentSchema } from '@/lib/seo/schema';
import { DEFAULT_LOCALE } from '@/lib/seo/site';
import AiPrototypeToProductionPage from './aiPrototypeToProduction';
import FromLovableToProductionPage from './fromLovableToProduction';
import FromBoltToProductionPage from './fromBoltToProduction';
import FromV0ToProductionPage from './fromV0ToProduction';
import FromReplitToProductionPage from './fromReplitToProduction';
import FromCursorToProductionPage from './fromCursorToProduction';
import AiAppSecurityAuditPage from './aiAppSecurityAudit';
import FreelancerToFinishVibeCodedAppPage from './freelancerToFinishVibeCodedApp';
import AiAppCicdSetupPage from './aiAppCicdSetup';
import AiAppBuilderWithBackendPage from './aiAppBuilderWithBackend';
import ProductionReadinessChecklistPage from './productionReadinessChecklist';
import MigrateFromBoltToAwsPage from './migrateFromBoltToAws';

// Long-form SEO pages: use <SeoPricing /> from @/components/seo/pricing for deployment pricing.
// Security audit pages: use <AuditPricing /> from @/components/seo/auditPricing.
// Finish pages: use <FinishPricing /> from @/components/seo/finishPricing.
// CI/CD pages: use <CicdPricing /> from @/components/seo/cicdPricing.
// Backend pages: use <BackendPricing /> from @/components/seo/backendPricing.
// AWS migration pages: use <MigrationPricing /> from @/components/seo/migrationPricing.

export default function SEOPageComponent({
	seoData,
	dict,
	langName,
	slug,
	pricingList,
	testimonialsList,
}) {

	// If no seoData, show error message
	if (!seoData) {
		return (
			<div className='container mx-auto md:px-5 py-20'>
				<div className='text-center'>
					<h1 className='text-2xl font-bold mb-4 text-red-500'>SEO Page Data Not Found</h1>
					<p className='text-base-content/70'>Please check the console for details.</p>
					<p className='mt-4 text-sm'>Debug: seoData is {seoData === null ? 'null' : seoData === undefined ? 'undefined' : 'exists'}</p>
				</div>
			</div>
		);
	}

	// Build locale objects from SEO data - use SEO data ONLY
	// IMPORTANT: Don't fall back to dict - if SEO data is missing, show empty string
	const heroLocale = {
		h1: seoData.pageTitle || seoData.heroTitle || 'MISSING TITLE',
		h2: seoData.heroSubtitle || 'MISSING SUBTITLE',
	};
	
	const featureLocale = {
		h2: seoData.sectionLabel || '',
		h3: seoData.sectionHeading || '',
		description1: seoData.sectionDescription || '',
	};
	
	const ctaLocale = {
		h2: seoData.ctaHeadline || '',
		h3: seoData.ctaSubtext || '',
	};
	
	
	const ctaButtonLocale = {
		btn1: seoData.ctaButton || dict?.CTAButton?.btn1 || 'Get Started',
		btn2: seoData.secondaryCtaButton || dict?.CTAButton?.btn2 || 'Schedule Consultation',
	};
	
	const faqLocale = dict?.Faq || {};
	// Use SEO-specific FAQ if available, otherwise fall back to the service FAQ for this locale.
	const seoFaqList = seoData.faqList && seoData.faqList.length > 0 ? seoData.faqList : null;
	const defaultFaqList = FAQList[`FAQ_${langName.toUpperCase()}`] || [];
	const faqList = seoFaqList || defaultFaqList; // Always have a FAQ list to show
	const path = `/${slug}`;
	const jsonLd = compactJsonLd([
		slug === 'production-readiness-checklist' ? (langName === DEFAULT_LOCALE ? readinessAssessmentSchema() : null) : serviceSchema({
			name: seoData.metaTitle || seoData.heroTitle,
			description: seoData.metaDescription || seoData.heroSubtitle,
			path,
			locale: langName,
			image: seoData.featuredImage || '/og.png',
		}),
		faqSchema({ faqList, path, locale: langName }),
		breadcrumbSchema({
			locale: langName,
			items: [
				{ name: 'Home', path: '/' },
				{ name: seoData.metaTitle || seoData.heroTitle, path },
			],
		}),
	]);

	if (slug === 'ai-prototype-to-production' && langName === DEFAULT_LOCALE) {
		return (
			<div className='container mx-auto md:px-5'>
				<JsonLd data={jsonLd} />
				<AiPrototypeToProductionPage
					seoData={seoData}
					dict={dict}
					langName={langName}
				/>
				<RelatedGuides langName={langName} currentSlug={slug} limit={6} />
			</div>
		);
	}

	if (slug === 'from-lovable-to-production' && langName === DEFAULT_LOCALE) {
		return (
			<div className='container mx-auto md:px-5'>
				<JsonLd data={jsonLd} />
				<FromLovableToProductionPage langName={langName} seoData={seoData} />
				<RelatedGuides langName={langName} currentSlug={slug} limit={6} />
			</div>
		);
	}

	if (slug === 'from-bolt-to-production' && langName === DEFAULT_LOCALE) {
		return (
			<div className='container mx-auto md:px-5'>
				<JsonLd data={jsonLd} />
				<FromBoltToProductionPage langName={langName} seoData={seoData} />
				<RelatedGuides langName={langName} currentSlug={slug} limit={6} />
			</div>
		);
	}

	if (slug === 'from-v0-to-production' && langName === DEFAULT_LOCALE) {
		return (
			<div className='container mx-auto md:px-5'>
				<JsonLd data={jsonLd} />
				<FromV0ToProductionPage langName={langName} seoData={seoData} />
				<RelatedGuides langName={langName} currentSlug={slug} limit={6} />
			</div>
		);
	}

	if (slug === 'from-replit-to-production' && langName === DEFAULT_LOCALE) {
		return (
			<div className='container mx-auto md:px-5'>
				<JsonLd data={jsonLd} />
				<FromReplitToProductionPage langName={langName} seoData={seoData} />
				<RelatedGuides langName={langName} currentSlug={slug} limit={6} />
			</div>
		);
	}

	if (slug === 'from-cursor-to-production' && langName === DEFAULT_LOCALE) {
		return (
			<div className='container mx-auto md:px-5'>
				<JsonLd data={jsonLd} />
				<FromCursorToProductionPage langName={langName} seoData={seoData} />
				<RelatedGuides langName={langName} currentSlug={slug} limit={6} />
			</div>
		);
	}

	if (slug === 'ai-app-security-audit' && langName === DEFAULT_LOCALE) {
		return (
			<div className='container mx-auto md:px-5'>
				<JsonLd data={jsonLd} />
				<AiAppSecurityAuditPage langName={langName} seoData={seoData} />
				<RelatedGuides langName={langName} currentSlug={slug} limit={6} />
			</div>
		);
	}

	if (slug === 'freelancer-to-finish-vibe-coded-app' && langName === DEFAULT_LOCALE) {
		return (
			<div className='container mx-auto md:px-5'>
				<JsonLd data={jsonLd} />
				<FreelancerToFinishVibeCodedAppPage langName={langName} seoData={seoData} />
				<RelatedGuides langName={langName} currentSlug={slug} limit={6} />
			</div>
		);
	}

	if (slug === 'ai-app-cicd-setup' && langName === DEFAULT_LOCALE) {
		return (
			<div className='container mx-auto md:px-5'>
				<JsonLd data={jsonLd} />
				<AiAppCicdSetupPage langName={langName} seoData={seoData} />
				<RelatedGuides langName={langName} currentSlug={slug} limit={6} />
			</div>
		);
	}

	if (slug === 'ai-app-builder-with-backend' && langName === DEFAULT_LOCALE) {
		return (
			<div className='container mx-auto md:px-5'>
				<JsonLd data={jsonLd} />
				<AiAppBuilderWithBackendPage langName={langName} seoData={seoData} />
				<RelatedGuides langName={langName} currentSlug={slug} limit={6} />
			</div>
		);
	}

	if (slug === 'production-readiness-checklist' && langName === DEFAULT_LOCALE) {
		return (
			<div className='container mx-auto md:px-5'>
				<JsonLd data={jsonLd} />
				<ProductionReadinessChecklistPage langName={langName} seoData={seoData} />
				<RelatedGuides langName={langName} currentSlug={slug} limit={6} />
			</div>
		);
	}

	if (slug === 'migrate-from-bolt-to-aws' && langName === DEFAULT_LOCALE) {
		return (
			<div className='container mx-auto md:px-5'>
				<JsonLd data={jsonLd} />
				<MigrateFromBoltToAwsPage langName={langName} seoData={seoData} />
				<RelatedGuides langName={langName} currentSlug={slug} limit={6} />
			</div>
		);
	}

	return (
		<div className='container mx-auto md:px-5'>
			<JsonLd data={jsonLd} />
	
			{/* Hero Section - Dynamic */}
			<Hero
				locale={heroLocale}
				CTALocale={ctaButtonLocale}
				seoData={seoData}
			/>

			{/* Feature Section - Dynamic */}
			<Feature
				locale={featureLocale}
				langName={langName}
				seoData={seoData}
			/>

			{slug === 'is-lovable-production-ready' && langName === DEFAULT_LOCALE && (
				<section className='mx-auto mb-10 max-w-4xl border-y border-base-content/15 px-4 py-8'>
					<h2 className='mb-3 text-2xl font-bold'>Three decisions before you publish a Lovable app</h2>
					<ul className='space-y-4 text-base-content/80'>
						<li><strong>Public prototype:</strong> A non-sensitive demo can often stay on Lovable hosting. Confirm the public experience works and no private data or credentials are exposed.</li>
						<li><strong>Private beta:</strong> For accounts, private files or team dashboards, verify access with separate test users. Follow the <a className='font-semibold text-primary underline' href='/blog/lovable-supabase-security-audit'>Lovable Supabase security audit</a> if you use that backend.</li>
						<li><strong>Paid production:</strong> Verify subscription permissions and failure handling, repeatable releases, monitoring and recovery. Use the <a className='font-semibold text-primary underline' href='/production-readiness-checklist#assessment'>free readiness assessment</a> and our <a className='font-semibold text-primary underline' href='/blog/from-lovable-to-production'>DIY launch checklist</a>.</li>
					</ul>
					<p className='mt-4 text-base-content/80'>If you already have a working build but need an engineer to fix the launch risks, <a className='font-semibold text-primary underline' href='/from-lovable-to-production'>hire a developer for your Lovable production launch</a>.</p>
				</section>
			)}

			{slug === 'vibe-coded-app-to-production' && langName === DEFAULT_LOCALE && (
				<section className='mx-auto mb-10 max-w-3xl border-y border-base-content/15 px-4 py-8'>
					<h2 className='mb-3 text-2xl font-bold'>Decide what your app needs before launch</h2>
					<p className='text-base-content/80'>
						Start with the <a className='font-semibold text-primary underline' href='/production-readiness-checklist#assessment'>production readiness assessment</a>.
						If your demo works but still needs a backend, billing and a release plan, see how we{' '}
						<a className='font-semibold text-primary underline' href='/ai-prototype-to-production'>turn an AI prototype into a production app</a>.
						If a key workflow is still broken, see what our{' '}
						<a className='font-semibold text-primary underline' href='/freelancer-to-finish-vibe-coded-app'>app rescue service</a>{' '}
						covers or <a className='font-semibold text-primary underline' href='/case-studies#vizment'>read the VizMint case study</a>.
					</p>
				</section>
			)}

			<SeoPricing />

			{/* Testimonial Section - Static (always shown) */}
			<Testimonial
				locale={dict.Testimonial}
				langName={langName}
			/>

			{/* FAQ Section - Always shown (uses SEO FAQ or default FAQ) */}
			<Faq
				locale={faqLocale}
				langName={langName}
				faqList={faqList}
			/>

			<RelatedGuides langName={langName} currentSlug={slug} limit={6} />

			{/* CTA Section - Dynamic */}
			<Cta
				locale={ctaLocale}
				CTALocale={ctaButtonLocale}
			/>
		</div>
	);
}
