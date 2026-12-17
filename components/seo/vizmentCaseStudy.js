const repairs = [
	{
		title: 'Excel uploads and processing',
		before: 'VizMint could not reliably process uploaded Excel files through its OpenAI API integration.',
		after: 'We repaired the upload and processing flow so the app could process Excel files again.',
	},
	{
		title: 'Results shown to users',
		before: 'The web app could not parse the responses from its API calls and display the results to users.',
		after: 'We fixed response parsing and connected the parsed results to the user interface.',
	},
	{
		title: 'Paid access',
		before: 'Users could bypass the paywall and reach features reserved for paying customers.',
		after: 'We fixed paywall enforcement so access to paid features respects the user’s subscription.',
	},
];

export default function VizmentCaseStudy({ summary = false }) {
	return (
		<section id='vizment' aria-labelledby='vizment-heading' className='mx-auto max-w-5xl border-y border-base-content/15 px-4 py-10 sm:px-0 md:py-14'>
			<p className='mb-2 text-sm font-semibold uppercase text-primary'>Client case study</p>
			<h2 id='vizment-heading' className='mb-4 text-2xl font-bold md:text-4xl'>
				VizMint: Excel processing and paid access repaired
			</h2>
			{summary ? (
				<>
					<p className='max-w-3xl leading-relaxed text-base-content/80'>
						VizMint had a working vibe-coded web app, but Excel processing through the OpenAI API was failing,
						results did not reach the user interface, and paid features could be accessed without a subscription.
						VibeToLive fixed all three.
					</p>
					<a href='/case-studies#vizment' className='mt-4 inline-block font-semibold text-primary underline'>
						Read what we fixed for VizMint
					</a>
				</>
			) : (
				<>
					<p className='max-w-3xl leading-relaxed text-base-content/80'>
						VizMint is a vibe-coded web app that lets users upload Excel files for analysis. We worked on its
						existing app to restore the path from spreadsheet upload to usable results and fix access to paid features.
					</p>
					<dl className='my-6 grid gap-6 md:grid-cols-3'>
						{repairs.map(({ title, before, after }) => (
							<div key={title}>
								<dt className='mb-2 font-bold'>{title}</dt>
								<dd className='space-y-2 text-base-content/80'>
									<p>{before}</p>
									<p>{after}</p>
								</dd>
							</div>
						))}
					</dl>
					<p className='mb-4 max-w-3xl text-base-content/80'>
						If a core workflow is failing in your own prototype, see how our{' '}
						<a href='/freelancer-to-finish-vibe-coded-app' className='font-semibold text-primary underline'>vibe-coded app rescue service</a>{' '}
						scopes fixes around the app you already built.
					</p>
					<div className='flex flex-wrap gap-x-6 gap-y-3'>
						<a href='https://vizmint.com/' className='font-semibold text-primary underline'>Visit VizMint</a>
						<a href='/production-review?from=case-studies' className='font-semibold text-primary underline'>Request a Free Production Review</a>
					</div>
				</>
			)}
		</section>
	);
}
