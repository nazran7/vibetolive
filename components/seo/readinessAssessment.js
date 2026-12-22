'use client';

import { useEffect, useRef, useState } from 'react';
import { FaArrowLeft, FaArrowRight, FaCheck, FaDownload, FaLink, FaRegCopy, FaUndo } from 'react-icons/fa';
import { ANSWER_OPTIONS, ASSESSMENT_SECTIONS, ASSESSMENT_STORAGE_KEY, ASSESSMENT_URL, QUESTIONS, getReadinessResult, makeReadinessReport, sanitizeAnswers } from '@/lib/readinessAssessment.mjs';
import { trackAssessmentEvent } from '@/lib/assessmentAnalytics';

const answerStyles = {
	pass: 'border-success bg-success/10',
	fail: 'border-error bg-error/10',
	unknown: 'border-warning bg-warning/10',
	na: 'border-base-content/40 bg-base-200',
};

export default function ReadinessAssessment() {
	const [answers, setAnswers] = useState({});
	const [step, setStep] = useState(0);
	const [showResult, setShowResult] = useState(false);
	const [loaded, setLoaded] = useState(false);
	const [notice, setNotice] = useState('');
	const [manualCopy, setManualCopy] = useState('');
	const [confirmReset, setConfirmReset] = useState(false);
	const heading = useRef(null);
	const started = useRef(false);
	const completed = useRef(false);
	const moveFocus = useRef(false);
	const result = getReadinessResult(answers);
	const section = ASSESSMENT_SECTIONS[step];
	const stepAnswered = section.questions.filter(({ id }) => answers[id]).length;

	useEffect(() => {
		try {
			const saved = JSON.parse(localStorage.getItem(ASSESSMENT_STORAGE_KEY) || 'null');
			if (saved) {
				const restored = sanitizeAnswers(saved.answers);
				const summary = getReadinessResult(restored);
				setAnswers(restored);
				const firstIncomplete = ASSESSMENT_SECTIONS.findIndex((group) => group.questions.some(({ id }) => !restored[id]));
				setStep(Number.isInteger(saved.step) && saved.step >= 0 && saved.step < ASSESSMENT_SECTIONS.length ? saved.step : Math.max(firstIncomplete, 0));
				setShowResult(saved.showResult === true && summary.complete);
				started.current = summary.answered > 0;
				completed.current = saved.showResult === true && summary.complete;
			}
		} catch {}
		setLoaded(true);
	}, []);

	useEffect(() => {
		if (!loaded) return;
		try {
			if (!Object.keys(answers).length) localStorage.removeItem(ASSESSMENT_STORAGE_KEY);
			else localStorage.setItem(ASSESSMENT_STORAGE_KEY, JSON.stringify({ answers, step, showResult }));
		} catch {}
	}, [answers, step, showResult, loaded]);

	useEffect(() => {
		if (!moveFocus.current) return;
		moveFocus.current = false;
		heading.current?.focus();
		heading.current?.scrollIntoView({ block: 'start' });
	}, [step, showResult]);

	function selectAnswer(id, value) {
		if (!started.current) {
			started.current = true;
			trackAssessmentEvent('readiness_start');
		}
		setAnswers((previous) => ({ ...previous, [id]: value }));
	}

	function navigate(next) {
		moveFocus.current = true;
		setNotice('');
		setManualCopy('');
		setConfirmReset(false);
		setShowResult(false);
		setStep(next);
	}

	function finish() {
		if (!result.complete) {
			navigate(ASSESSMENT_SECTIONS.findIndex((group) => group.questions.some(({ id }) => !answers[id])));
			return;
		}
		if (!completed.current) {
			completed.current = true;
			trackAssessmentEvent('readiness_complete');
		}
		moveFocus.current = true;
		setShowResult(true);
	}

	function reset() {
		setAnswers({});
		started.current = false;
		completed.current = false;
		navigate(0);
		setNotice('Assessment cleared.');
	}

	function downloadReport() {
		const url = URL.createObjectURL(new Blob([makeReadinessReport(answers)], { type: 'text/plain;charset=utf-8' }));
		const link = document.createElement('a');
		link.href = url;
		link.download = 'vibetolive-production-readiness-report.txt';
		link.click();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
		trackAssessmentEvent('readiness_download');
	}

	async function copy(value, message, share = false) {
		try {
			await navigator.clipboard.writeText(value);
			setNotice(message);
			setManualCopy('');
			if (share) trackAssessmentEvent('readiness_share');
		} catch {
			setManualCopy(value);
			setNotice('Select and copy the text below.');
		}
	}

	return (
		<section id='assessment' aria-labelledby='assessment-title' className='relative z-10 mx-auto w-full max-w-5xl scroll-mt-6 rounded-lg border border-base-content/20 bg-base-100 select-text'>
			<div className='flex items-center justify-between gap-3 border-b border-base-content/15 px-4 py-3 sm:px-6 sm:py-4'>
				<div className='min-w-0'>
					<p className='text-xs font-bold uppercase text-base-content/70'>Free self-assessment</p>
					<h2 id='assessment-title' className='mt-1 text-xl font-bold sm:text-2xl'>Production readiness assessment</h2>
				</div>
				<button type='button' className='btn btn-sm btn-ghost shrink-0 gap-2' aria-label='Share tool' title='Copy the public assessment link' onClick={() => copy(ASSESSMENT_URL, 'Public assessment link copied.', true)}><FaLink aria-hidden='true' /> <span className='hidden sm:inline'>Share tool</span></button>
			</div>
			<div className='grid min-w-0 md:grid-cols-[220px_minmax(0,1fr)]'>
				<aside className='border-b border-base-content/15 bg-base-200/50 p-4 sm:p-6 md:border-b-0 md:border-r'>
					<div className='mb-2 flex items-center justify-between gap-2 text-sm font-semibold'><span>Progress</span><span className='tabular-nums'>{result.answered}/{QUESTIONS.length}</span></div>
					<progress className='progress progress-primary h-2 w-full' value={result.answered} max={QUESTIONS.length} aria-label='Assessment progress' />
					<ol className='mt-3 grid grid-cols-2 gap-2 md:mt-5 md:grid-cols-1 md:gap-3' aria-label='Assessment sections'>
						{ASSESSMENT_SECTIONS.map((group, index) => {
							const done = group.questions.every(({ id }) => answers[id]);
							const current = !showResult && index === step;
							return <li key={group.id} aria-current={current ? 'step' : undefined} className={`flex min-w-0 items-center gap-2 text-xs sm:text-sm ${current ? 'font-bold text-base-content' : 'text-base-content/75'}`}>
								<span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs ${done ? 'border-success text-success' : current ? 'border-primary' : 'border-base-content/20'}`}>{done ? <FaCheck aria-label='Complete' /> : index + 1}</span>
								<span>{group.title}</span>
							</li>;
						})}
					</ol>
					<p className='mt-5 hidden text-xs leading-relaxed text-base-content/70 md:block'>No signup. Answers stay in this browser and are not sent to VibeToLive. We measure tool interactions, not your answers.</p>
					{result.answered > 0 && <div className='mt-4'>
						{confirmReset ? <div className='space-y-2 text-sm'><p>Clear your saved answers?</p><div className='flex flex-wrap gap-2'><button type='button' className='btn btn-sm btn-error' onClick={reset}>Clear</button><button type='button' className='btn btn-sm btn-ghost' onClick={() => setConfirmReset(false)}>Cancel</button></div></div> : <button type='button' className='btn btn-sm btn-ghost px-2' onClick={() => setConfirmReset(true)}><FaUndo aria-hidden='true' /> Reset</button>}
					</div>}
				</aside>
				<div className='min-w-0 p-4 sm:p-6 md:p-8'>
					{showResult && result.complete ? (
						<div>
							<h3 ref={heading} tabIndex={-1} className='scroll-mt-6 text-xl font-bold outline-none sm:text-2xl'>Your readiness report</h3>
							<div className='mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-base-content/15 py-5'>
								<div className='shrink-0'><p className='text-5xl font-bold tabular-nums'>{result.score}%</p><p className='mt-1 text-xs text-base-content/75'>{result.verified} of {result.applicable} applicable checks verified</p></div>
								<div className='min-w-0 flex-1 basis-40'><p className={`text-lg font-bold ${result.blockers.length ? 'text-error' : result.improvements.length ? 'text-base-content' : 'text-success'}`}>{result.status}</p><p className='mt-1 text-sm'>{result.blockers.length} critical checks to resolve / {result.improvements.length} other follow-ups</p></div>
							</div>
							<p className='mt-3 text-sm text-base-content/75'>This is a self-reported screening, not an automated scan, security audit or certification. A high percentage does not override a failed or unverified critical check.</p>
							{[{ title: 'Resolve before launch', items: result.blockers }, { title: 'Other follow-up', items: result.improvements }].map(({ title, items }) => <div key={title} className='mt-6'>
								<h4 className='mb-2 font-bold'>{title} ({items.length})</h4>
								{items.length ? <ul className='divide-y divide-base-content/10'>{items.map((q) => <li key={q.id} className='py-3 text-sm'><div className='flex flex-wrap items-center gap-x-3 gap-y-1'><span className='font-bold'>{q.title}</span><span className='text-xs text-base-content/70'>{result.answers[q.id] === 'fail' ? 'Needs work' : 'Not sure'}</span></div><p className='mt-1 leading-relaxed text-base-content/80'>{q.action}</p><a href={`#checklist-${q.guide}`} className='mt-1 inline-block text-sm font-semibold text-primary underline'>Detailed checklist</a></li>)}</ul> : <p className='text-sm text-base-content/70'>None reported.</p>}
							</div>)}
							<div className='mt-6 flex flex-wrap gap-2'>
								<button type='button' className='btn btn-sm btn-outline' onClick={downloadReport}><FaDownload aria-hidden='true' /> Download report</button>
								<button type='button' className='btn btn-sm btn-outline' onClick={() => copy(makeReadinessReport(answers), 'Report copied.')}><FaRegCopy aria-hidden='true' /> Copy report</button>
								<button type='button' className='btn btn-sm btn-ghost' onClick={() => navigate(0)}>Edit answers</button>
							</div>
							<div className='mt-6 border-t border-base-content/15 pt-5'>
								<h4 className='font-bold'>Want an engineer to review your findings?</h4>
								<p className='mt-2 text-sm text-base-content/80'>Bring your report to a free 30-minute production review. We can help prioritize fixes. See how we repaired <a href='/case-studies#vizment' className='font-semibold text-primary underline'>VizMint&apos;s spreadsheet processing and paywall</a>.</p>
								<a href='/production-review?from=assessment' onClick={() => trackAssessmentEvent('readiness_review_click')} className='btn btn-primary mt-4 h-auto min-h-12 w-full whitespace-normal rounded-lg sm:w-auto'>Request a production review <FaArrowRight aria-hidden='true' /></a>
							</div>
						</div>
					) : (
						<>
							<div className='mb-5 flex flex-wrap items-center justify-between gap-2'>
								<h3 ref={heading} tabIndex={-1} className='scroll-mt-6 text-xl font-bold outline-none sm:text-2xl'>{section.title}</h3>
								<span className='text-xs font-semibold text-base-content/60'>Step {step + 1} of {ASSESSMENT_SECTIONS.length}</span>
							</div>
							<p className='mb-4 text-sm text-base-content/75'>Choose Verified only if you have tested the check. If you cannot confirm it, choose Not sure.</p>
							<div className='divide-y divide-base-content/10'>
								{section.questions.map((q) => <fieldset key={q.id} disabled={!loaded} className='min-w-0 py-4'>
									<legend className='sr-only'>{q.title}: {q.prompt}</legend>
									<div className='flex flex-wrap items-center gap-x-2 gap-y-1'><p className='font-bold'>{q.title}</p>{q.critical && <span className='text-xs font-semibold text-error'>Critical</span>}</div>
									<p className='my-2 text-sm leading-relaxed text-base-content/80'>{q.prompt}</p>
									<div className='grid grid-cols-2 gap-2 sm:grid-cols-4'>
										{ANSWER_OPTIONS.filter(({ value }) => value !== 'na' || q.optional).map(({ value, label }) => <label key={value} className={`flex min-h-11 min-w-0 cursor-pointer items-center gap-2 rounded-md border px-2 py-2 text-xs font-medium sm:text-sm ${answers[q.id] === value ? answerStyles[value] : 'border-base-content/20 hover:bg-base-200'}`}><input type='radio' name={`readiness-${q.id}`} value={value} checked={answers[q.id] === value} onChange={() => selectAnswer(q.id, value)} className='radio radio-primary radio-xs shrink-0' /><span>{label}</span></label>)}
									</div>
								</fieldset>)}
							</div>
							<div className='mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-base-content/15 pt-4'>
								<button type='button' className='btn btn-ghost btn-sm' disabled={step === 0 || !loaded} onClick={() => navigate(step - 1)}><FaArrowLeft aria-hidden='true' /> Back</button>
								<span className='text-xs text-base-content/70 tabular-nums' aria-live='polite'>{stepAnswered}/{section.questions.length} answered</span>
								<button type='button' className='btn btn-primary btn-sm rounded-md' disabled={!loaded || stepAnswered < section.questions.length} onClick={() => step === ASSESSMENT_SECTIONS.length - 1 ? finish() : navigate(step + 1)}>{step === ASSESSMENT_SECTIONS.length - 1 ? 'View report' : 'Continue'} <FaArrowRight aria-hidden='true' /></button>
							</div>
						</>
					)}
					<p role='status' className='mt-3 text-sm text-base-content/75'>{notice}</p>
					{manualCopy && <textarea readOnly aria-label='Text to copy' value={manualCopy} onFocus={(event) => event.target.select()} className='textarea textarea-bordered mt-2 h-28 w-full' />}
				</div>
			</div>
			<p className='border-t border-base-content/15 px-4 py-3 text-xs text-base-content/75 md:hidden'>No signup. Answers stay in this browser. We measure tool interactions, not your answers.</p>
			<noscript><p className='border-t border-base-content/15 p-4 text-sm'>The interactive assessment requires JavaScript. You can still use the <a href='#checklist' className='font-semibold underline'>full launch checklist</a> below.</p></noscript>
		</section>
	);
}
