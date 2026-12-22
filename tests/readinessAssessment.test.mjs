import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ASSESSMENT_SECTIONS, QUESTIONS, sanitizeAnswers, getReadinessResult, makeReadinessReport } from '../lib/readinessAssessment.mjs';

const all = (answer) => Object.fromEntries(QUESTIONS.map(({ id }) => [id, answer]));

test('18 unique questions have actions, guide anchors, and four sections', () => {
	assert.equal(QUESTIONS.length, 18);
	assert.equal(new Set(QUESTIONS.map(({ id }) => id)).size, QUESTIONS.length);
	assert.equal(ASSESSMENT_SECTIONS.length, 4);
	assert.ok(QUESTIONS.every((q) => q.action && q.guide >= 1 && q.guide <= 16));
});

test('unfinished assessments cannot produce a score or a report', () => {
	const result = getReadinessResult({ auth: 'pass' });
	assert.equal(result.answered, 1);
	assert.equal(result.score, null);
	assert.equal(result.complete, false);
	assert.equal(makeReadinessReport({ auth: 'pass' }), '');
});

test('verified checks have a complete score, without a certification claim', () => {
	const result = getReadinessResult(all('pass'));
	assert.equal(result.score, 100);
	assert.equal(result.status, 'All applicable checks verified');
	assert.equal(result.blockers.length, 0);
	assert.match(makeReadinessReport(all('pass')), /does not inspect your app or certify/);
});

test('a single failed paywall check overrides a high percentage', () => {
	const answers = { ...all('pass'), billing: 'fail' };
	const result = getReadinessResult(answers);
	assert.equal(result.score, 94);
	assert.equal(result.status, 'Launch blockers found');
	assert.deepEqual(result.blockers.map(({ id }) => id), ['billing']);
	assert.match(makeReadinessReport(answers), /Payment and paywall enforcement \(Needs work\)/);
});

test('unknown critical checks are not counted as verified', () => {
	const result = getReadinessResult({ ...all('pass'), rls: 'unknown' });
	assert.equal(result.score, 94);
	assert.equal(result.status, 'Critical checks unverified');
	assert.equal(result.blockers.length, 1);
});

test('a failed check takes priority over an unknown critical check', () => {
	const result = getReadinessResult({ ...all('pass'), rls: 'unknown', workflow: 'fail' });
	assert.equal(result.status, 'Launch blockers found');
	assert.equal(result.blockers.length, 2);
});

test('noncritical failures or uncertainty produce follow-up', () => {
	const result = getReadinessResult({ ...all('pass'), monitoring: 'unknown', rollback: 'fail' });
	assert.equal(result.status, 'Follow-up needed');
	assert.equal(result.blockers.length, 0);
	assert.equal(result.improvements.length, 2);
});

test('unused optional features are removed from denominator', () => {
	const answers = Object.fromEntries(QUESTIONS.map((q) => [q.id, q.optional ? 'na' : 'pass']));
	const result = getReadinessResult(answers);
	assert.equal(result.answered, 18);
	assert.equal(result.score, 100);
	assert.equal(result.applicable, QUESTIONS.filter((q) => !q.optional).length);
	assert.match(makeReadinessReport(answers), /Not used/);
});

test('malformed storage and attempts to skip required checks are ignored', () => {
	assert.deepEqual(sanitizeAnswers(null), {});
	assert.deepEqual(sanitizeAnswers([]), {});
	assert.deepEqual(sanitizeAnswers({ secrets: 'na', missing: 'pass', auth: 'unexpected', billing: 'na' }), { billing: 'na' });
	assert.equal(getReadinessResult(all('na')).complete, false);
});

test('all failures or uncertainties produce zero percentage, with a report', () => {
	assert.equal(getReadinessResult(all('fail')).score, 0);
	assert.equal(getReadinessResult(all('unknown')).score, 0);
	assert.ok(makeReadinessReport(all('fail')).includes('Critical checks to resolve before launch'));
});
