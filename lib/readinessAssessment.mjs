export const ASSESSMENT_PATH = '/production-readiness-checklist#assessment';
export const ASSESSMENT_URL = `https://www.vibetolive.dev${ASSESSMENT_PATH}`;
export const ASSESSMENT_STORAGE_KEY = 'vibetolive:readiness:v1';

export const ANSWER_OPTIONS = [
	{ value: 'pass', label: 'Verified' },
	{ value: 'fail', label: 'Needs work' },
	{ value: 'unknown', label: 'Not sure' },
	{ value: 'na', label: 'Not used' },
];

export const ASSESSMENT_SECTIONS = [
	{
		id: 'security', title: 'Security & access', questions: [
			{ id: 'auth', title: 'Account security', critical: true, optional: true, prompt: 'Can users sign in, recover access and sign out on the deployed app, with private routes protected?', action: 'Test signup, recovery, session expiry and direct private URLs as a logged-out user.', guide: 1 },
			{ id: 'ownership', title: 'Data ownership', critical: true, optional: true, prompt: 'Have you verified that two different users cannot read or change each other\'s private data (including direct API requests)?', action: 'Use two test accounts in staging. Verify that server permissions and database rules reject cross-account reads and writes.', guide: 2 },
			{ id: 'rls', title: 'Database and storage rules', critical: true, optional: true, prompt: 'Are private database records and files protected by tested permissions, such as Supabase RLS policies?', action: 'Review table and storage access for anonymous users, owners and non-owners. Test read, create, update and delete permissions.', guide: 4 },
			{ id: 'admin', title: 'Admin permissions', critical: true, optional: true, prompt: 'Are privileged actions denied to ordinary users at the server or database, not just hidden in the UI?', action: 'Test admin endpoints and role changes with a normal test account.', guide: 8 },
			{ id: 'secrets', title: 'Secrets and API keys', critical: true, prompt: 'Have you checked that private keys and credentials never appear in browser code, public repositories or logs?', action: 'Inspect your public build and repository for private credentials; rotate any exposed secrets and move privileged calls server-side.', guide: 6 },
		],
	},
	{
		id: 'product', title: 'Product & payments', questions: [
			{ id: 'workflow', title: 'Main customer journey', critical: true, prompt: 'Can a new user complete your main product task on a deployed version and get the correct result, even after refreshing?', action: 'Rehearse the complete customer journey with realistic non-sensitive test data, from start to saved result.', guide: 12 },
			{ id: 'inputs', title: 'Inputs and file uploads', critical: true, optional: true, prompt: 'Does your backend reject invalid or oversized inputs and prevent unauthorized access to uploaded files?', action: 'Test invalid form inputs and unsupported or oversized test files; enforce validation and access checks server-side.', guide: 5 },
			{ id: 'ai', title: 'AI and external APIs', critical: true, optional: true, prompt: 'Can your app handle invalid API responses, timeouts and usage limits without losing data or exposing credentials?', action: 'Validate response shape, show a useful error, bound retries and usage, and test failure cases with a mock or test API.', guide: 5 },
			{ id: 'billing', title: 'Payment and paywall enforcement', critical: true, optional: true, prompt: 'Have you tested paid access, failed payments and cancellations, with trusted server-side subscription checks and verified billing events?', action: 'In payment test mode, check unpaid, paid and canceled accounts against the actual protected API. Verify signatures and duplicate event handling if using webhooks.', guide: 7 },
		],
	},
	{
		id: 'release', title: 'Release & recovery', questions: [
			{ id: 'deployment', title: 'Production deployment', critical: true, prompt: 'Does your deployed app work on its intended domain with HTTPS, correct production settings and a repeatable release process?', action: 'Rehearse a deployment and verify the domain, environment variables, authentication callbacks and main task.', guide: 10 },
			{ id: 'staging', title: 'Separate test environment', prompt: 'Can you test changes with separate test credentials and data without affecting live customers?', action: 'Create a separate staging or preview environment that cannot write to production data.', guide: 11 },
			{ id: 'backup', title: 'Data recovery', critical: true, optional: true, prompt: 'Do you have a recent backup of important stored data and have you tested restoring it somewhere safe?', action: 'Set a backup schedule and verify a restore in an isolated environment before depending on it.', guide: 3 },
			{ id: 'rollback', title: 'Rollback plan', prompt: 'Can you restore the last working release if a deployment fails, including a plan for database changes?', action: 'Document the last known good release, the rollback steps and how to handle incompatible data migrations.', guide: 10 },
			{ id: 'monitoring', title: 'Monitoring and alerts', prompt: 'Would you know about a broken core flow or server error before a customer tells you?', action: 'Set up error logging, uptime or critical-flow checks, and an alert destination someone actually checks.', guide: 13 },
		],
	},
	{
		id: 'quality', title: 'Quality & trust', questions: [
			{ id: 'qa', title: 'Real-world testing', prompt: 'Have you tested slow connections, empty states, error states and the main journey on mobile and desktop?', action: 'Test the happy path and failure paths on a deployed build. Record the expected and actual results.', guide: 12 },
			{ id: 'performance', title: 'Performance and limits', prompt: 'Does the app respond reliably under realistic use, including larger inputs or concurrent requests?', action: 'Measure the main workflow with realistic test data and review slow queries, resource limits and timeouts.', guide: 14 },
			{ id: 'trust', title: 'Privacy and support', prompt: 'Can customers understand how their information is used, what they are buying, and how to contact you?', action: 'Review relevant privacy, billing and support information for your product and audience; get specialist advice when needed.', guide: 15 },
			{ id: 'handoff', title: 'Ownership and handoff', prompt: 'Does someone know how to maintain the app, manage releases and respond when a service fails?', action: 'Document the hosting, services, logs, release owner and known risks without including credentials.', guide: 16 },
		],
	},
];

export const QUESTIONS = ASSESSMENT_SECTIONS.flatMap((section) => section.questions);

export function sanitizeAnswers(value) {
	if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
	return Object.fromEntries(QUESTIONS.flatMap((question) => {
		const answer = value[question.id];
		return ['pass', 'fail', 'unknown'].includes(answer) || (answer === 'na' && question.optional)
			? [[question.id, answer]] : [];
	}));
}

export function getReadinessResult(value) {
	const answers = sanitizeAnswers(value);
	const answered = Object.keys(answers).length;
	const applicable = QUESTIONS.filter(({ id }) => answers[id] !== 'na');
	const verified = applicable.filter(({ id }) => answers[id] === 'pass').length;
	const pending = applicable.filter(({ id }) => answers[id] === 'fail' || answers[id] === 'unknown');
	const blockers = pending.filter(({ critical }) => critical);
	const improvements = pending.filter(({ critical }) => !critical);
	const complete = answered === QUESTIONS.length;
	const score = complete ? Math.round(100 * verified / applicable.length) : null;
	let status = 'Assessment incomplete';
	if (complete) {
		if (blockers.some(({ id }) => answers[id] === 'fail')) status = 'Launch blockers found';
		else if (blockers.length) status = 'Critical checks unverified';
		else if (improvements.length) status = 'Follow-up needed';
		else status = 'All applicable checks verified';
	}
	return { answers, answered, complete, applicable: applicable.length, verified, score, blockers, improvements, status };
}

export function makeReadinessReport(value) {
	const result = getReadinessResult(value);
	if (!result.complete) return '';
	const { answers, score, verified, applicable, status, blockers, improvements } = result;
	const labels = Object.fromEntries(ANSWER_OPTIONS.map(({ value, label }) => [value, label]));
	const formatActions = (items) => items.length ? items.map((q) => `- ${q.title} (${labels[answers[q.id]]}): ${q.action}`).join('\n') : '- None reported.';
	return [
		'VibeToLive | Production readiness assessment',
		`${score}% of applicable checks verified (${verified}/${applicable})`,
		status,
		'Self-reported screening only. This does not inspect your app or certify security or launch readiness.',
		'\nCritical checks to resolve before launch:', formatActions(blockers),
		'\nOther follow-up:', formatActions(improvements),
		'\nYour answers:', ...ASSESSMENT_SECTIONS.map((section) => `${section.title}:\n${section.questions.map((q) => `- ${q.title}: ${labels[answers[q.id]]}`).join('\n')}`),
		`\nAssessment: ${ASSESSMENT_URL}`,
		'Free production review: https://www.vibetolive.dev/production-review?from=assessment',
	].join('\n');
}
