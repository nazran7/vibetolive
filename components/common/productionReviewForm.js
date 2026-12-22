'use client';

import { useEffect, useRef, useState } from 'react';
import { TALLY_FORM_URL } from '@/lib/seo/site';
import { ASSESSMENT_STORAGE_KEY, makeReadinessReport } from '@/lib/readinessAssessment.mjs';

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
	assessment: '/production-readiness-checklist',
	'lovable-security': '/blog/lovable-supabase-security-audit',
	'security-guide': '/blog/security-gaps-in-ai-generated-code',
	'case-studies': '/case-studies',
};

export default function ProductionReviewForm() {
	const frame = useRef(null);
	const [ready, setReady] = useState(false);
	const [assessmentReport, setAssessmentReport] = useState('');
	const [copyStatus, setCopyStatus] = useState('');
	const [showReport, setShowReport] = useState(false);
	const opened = useRef(false);
	const submitted = useRef(false);

	useEffect(() => {
		const source = new URLSearchParams(window.location.search).get('from');
		const sourcePage = Object.hasOwn(reviewSources, source) ? reviewSources[source] : '/production-review';
		if (source === 'assessment') {
			try {
				const saved = JSON.parse(localStorage.getItem(ASSESSMENT_STORAGE_KEY) || 'null');
				setAssessmentReport(makeReadinessReport(saved?.answers));
			} catch {}
		}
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
			if (event.origin !== tallyUrl.origin || !frame.current || event.source !== frame.current.contentWindow) return;

			let message;
			try {
				message = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
			} catch {
				return;
			}
			if (message?.payload?.formId !== formId) return;

			if (['Tally.FormLoaded', 'Tally.FormPageView'].includes(message.event) && !opened.current) {
				opened.current = true;
				track('production_review_form_view');
			}
			if (message.event === 'Tally.FormSubmitted' && !submitted.current) {
				submitted.current = true;
				track('generate_lead');
			}
		}

		window.addEventListener('message', onFormMessage);
		setReady(true);
		return () => window.removeEventListener('message', onFormMessage);
	}, []);

	return (
		<>
			{assessmentReport && <section className='mb-5 rounded-lg border border-primary/25 bg-base-200/50 p-4' aria-label='Your assessment report'>
				<h2 className='font-bold'>Bring your readiness report</h2>
				<p className='mt-1 text-sm text-base-content/75'>Copy your findings into the questionnaire if you choose. Your answers have not been shared automatically.</p>
				<div className='mt-3 flex flex-wrap gap-2'>
					<button type='button' className='btn btn-sm btn-outline' onClick={async () => {
						try { await navigator.clipboard.writeText(assessmentReport); setCopyStatus('Report copied.'); }
						catch { setShowReport(true); setCopyStatus('Select and copy the report below.'); }
					}}>Copy report</button>
					<button type='button' className='btn btn-sm btn-ghost' onClick={() => setShowReport(!showReport)}>{showReport ? 'Hide report' : 'View report'}</button>
				</div>
				<p role='status' className='mt-2 text-sm'>{copyStatus}</p>
				{showReport && <textarea readOnly value={assessmentReport} aria-label='Assessment report' className='textarea textarea-bordered mt-2 w-full h-40' onFocus={(event) => event.target.select()} />}
			</section>}
			{ready ? <iframe ref={frame} src={embedUrl.href} title='Production review questionnaire' className='h-[720px] w-full rounded-lg border border-base-content/15 bg-white' /> : <div className='h-[720px] w-full rounded-lg border border-base-content/15 bg-base-200' aria-label='Loading production review questionnaire' />}
			<a href={TALLY_FORM_URL} target='_blank' rel='noreferrer' className='mt-3 inline-block text-sm text-primary underline'>
				Open the questionnaire in a new tab
			</a>
		</>
	);
}
