import Hero from '@/components/home/hero';
import IsThisYou from '@/components/home/isThisYou';
import Feature from '@/components/home/feature';
import Audience from '@/components/home/audience';
import Pricing from '@/components/home/pricing';
import Testimonial from '@/components/home/testimonial';
import Faq from '@/components/home/faq';
import Cta from '@/components/home/cta';
import RelatedGuides from '@/components/seo/relatedGuides';
import JsonLd from '@/components/seo/jsonLd';
import { FAQList } from '@/lib/faqsList';
import { compactJsonLd, faqSchema, serviceSchema } from '@/lib/seo/schema';

export default function HomePageContent({ dict, langName }) {
	const faqList = FAQList[`FAQ_${langName.toUpperCase()}`] || [];
	const jsonLd = compactJsonLd([
		serviceSchema({
			name: dict.Hero?.h1 || 'AI Prototype to Production',
			description: dict.Hero?.h2,
			path: '/',
			locale: langName,
		}),
		faqSchema({ faqList, path: '/', locale: langName }),
	]);

	return (
		<div className='container mx-auto md:px-5'>
			<JsonLd data={jsonLd} />
			<Hero
				locale={dict.Hero}
				CTALocale={dict.CTAButton}
				reviewHref={langName === 'en' ? '/production-review?from=home' : undefined}
			/>
			{langName === 'en' && <section className='mx-auto max-w-5xl px-4 py-6 border-y border-base-content/15' aria-labelledby='home-assessment'>
				<div className='flex flex-wrap items-center justify-between gap-4'>
					<div className='max-w-2xl'><h2 id='home-assessment' className='text-xl font-bold'>Is your vibe-coded app ready to launch?</h2><p className='mt-1 text-sm text-base-content/75'>Check 18 production risks and get a free personalized action plan. No signup required.</p></div>
					<a href='/production-readiness-checklist#assessment' className='btn btn-primary rounded-lg'>Take the assessment</a>
				</div>
			</section>}
			<IsThisYou
				locale={dict.IsThisYou}
			/>
			<Feature
				locale={dict.Feature}
				langName={langName}
			/>
			<Audience
				locale={dict.Audience}
			/>
			<RelatedGuides langName={langName} />
			<Pricing
				locale={dict.Pricing}
				langName={langName}
			/>
			<Testimonial
				locale={dict.Testimonial}
				langName={langName}
			/>
			<Faq
				locale={dict.Faq}
				langName={langName}
			/>
			<Cta
				locale={dict.CTA}
				CTALocale={dict.CTAButton}
				reviewHref={langName === 'en' ? '/production-review?from=home' : undefined}
			/>
		</div>
	);
}
