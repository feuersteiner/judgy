import { expect, test } from 'bun:test';
import { JudgyError } from '../../index.ts';
import { runner } from '../../requests/index.ts';
import { fake } from '../fake.ts';

test('the thresholds default to 0.7 and 0.3, and maxQuestions to Infinity', () => {
	const run = runner(fake([]));

	expect(run).toMatchObject({ yes: 0.7, no: 0.3, maxQuestions: Infinity });
});

test('the options and the provider set the thresholds and maxQuestions', () => {
	const run = runner(fake([], { maxQuestions: 8 }), { yes: 0.9, no: 0.1 });

	expect(run).toMatchObject({ yes: 0.9, no: 0.1, maxQuestions: 8 });
});

test.each([
	{ yes: 1.2 },
	{ no: -0.1 },
	{ yes: Number.NaN },
	{ yes: 0.5, no: 0.5 },
	{ yes: 0.2 },
	{ yes: 0.4, no: 0.6 }
])('invalid thresholds %p throw a JudgyError', (options) => {
	expect(() => runner(fake([]), options)).toThrow(JudgyError);
});

test('the bounds 0 and 1 are valid thresholds', () => {
	expect(runner(fake([]), { yes: 1, no: 0 })).toMatchObject({ yes: 1, no: 0 });
});

test('verdict is yes at or above yes, no at or below no, unsure between', () => {
	const { verdict } = runner(fake([]));

	expect([1, 0.7, 0.69, 0.5, 0.31, 0.3, 0].map(verdict)).toEqual([
		'yes',
		'yes',
		'unsure',
		'unsure',
		'unsure',
		'no',
		'no'
	]);
});

test('verdict follows custom thresholds', () => {
	const { verdict } = runner(fake([]), { yes: 0.9, no: 0.6 });

	expect([0.9, 0.7, 0.6].map(verdict)).toEqual(['yes', 'unsure', 'no']);
});
