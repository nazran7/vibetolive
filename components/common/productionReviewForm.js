'use client';

import { useEffect, useRef } from 'react';
import { TALLY_FORM_URL } from '@/lib/seo/site';

const tallyUrl = new URL(TALLY_FORM_URL);
const formId = tallyUrl.pathname.split('/').pop();
const embedUrl = new URL(`/embed/${formId}?alignLeft=1&hideTitle=1`, tallyUrl);
const reviewSources = {
	home: '/',
	lovable: '/from-lovable-to-production',
	'lovable-guide': '/blog/from-lovable-to-production',
	'app-rescue': '/freelancer-to-finish-vibe-coded-app',
	prototype: '/ai-prototype-to-production',
	security: '/ai-app-security-audit',
	checklist: '/production-readiness-checklist',
	'security-guide': '/blog/security-gaps-in-ai-generated-code',
	'case-studies': '/case-studies',
};

export default function ProductionReviewForm() {
	const frame = useRef(null);
	const opened = useRef(false);
	const submitted = useRef(false);

	useEffect(() => {
		const source = new URLSearchParams(window.location.search).get('from');
		const sourcePage = Object.hasOwn(reviewSources, source) ? reviewSources[source] : '/production-review';
		let landingPage = sourcePage;
		try {
			const stored = JSON.parse(window.sessionStorage.getItem('vibetolive:review-landing') || 'null');
			if (stored?.path && stored.path !== '/production-review') landingPage = stored.path;
		} catch {}

		function track(name) {
			window.dataLayer ||= [];
			function gtag() { window.dataLayer.push(arguments); }
			gtag('event', name, { review_source_path: sourcePage, review_landing_path: landingPage });
		}

		function onFormMessage(event) {
			if (event.origin !== tallyUrl.origin || event.source !== frame.current?.contentWindow) return;

			let message;
			try {
				message = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
			} catch {
				return;
			}
			if (message?.payload?.formId !== formId) return;

			if (message.event === 'Tally.FormPageView' && !opened.current) {
				opened.current = true;
				track('production_review_form_view');
			}
			if (message.event === 'Tally.FormSubmitted' && !submitted.current) {
				submitted.current = true;
				track('generate_lead');
			}
		}

		window.addEventListener('message', onFormMessage);
		return () => window.removeEventListener('message', onFormMessage);
	}, []);

	return (
		<>
			<iframe ref={frame} src={embedUrl.href} title='Production review questionnaire' className='h-[720px] w-full rounded-lg border border-base-content/15 bg-white' />
			<a href={TALLY_FORM_URL} target='_blank' rel='noreferrer' className='mt-3 inline-block text-sm text-primary underline'>
				Open the questionnaire in a new tab
			</a>
		</>
	);
}
