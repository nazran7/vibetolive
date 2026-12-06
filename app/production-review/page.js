import Navbar from '@/components/common/navbar';
import Footer from '@/components/common/footer';
import ProductionReviewForm from '@/components/common/productionReviewForm';

export const metadata = {
	title: 'Free Production Review | VibeToLive.dev',
	description: 'Tell us about your AI-built app and what is blocking your launch.',
	robots: { index: false, follow: true },
	alternates: { canonical: '/production-review', languages: null },
};

export default function Page() {
	return (
		<>
			<Navbar />
			<main className='mx-auto max-w-3xl px-4 py-10 md:py-14'>
				<h1 className='mb-3 text-3xl font-bold md:text-4xl'>Free 30-Minute Production Review</h1>
				<p className='mb-6 max-w-2xl text-base-content/80'>
					Tell us what you built, what is blocking launch, and when you want to go live. After submitting, you can book your review.
				</p>
				<ProductionReviewForm />
			</main>
			<Footer />
		</>
	);
}
