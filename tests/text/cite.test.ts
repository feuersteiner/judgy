import { expect, test } from 'bun:test';
import { Judgy } from '../../index.ts';
import { createBoolAnswer, FakeProvider } from '../fake.ts';
import type { InputContext, Question } from '../../index.ts';

const email = [
	'Hello there.',
	'We promise fast results.',
	'Guaranteed to double your sales.',
	'',
	'Results may vary.'
].join('\n');

const chances: Readonly<Record<string, Readonly<Record<string, number>>>> = {
	'Does this back it?': {
		'Hello there.': 0.74,
		'We promise fast results.': 0.75,
		'Guaranteed to double your sales.': 0.93,
		'Results may vary.': 0.05
	},
	'Does this break it?': {
		'Hello there.': 0.1,
		'We promise fast results.': 0.1,
		'Guaranteed to double your sales.': 0.2,
		'Results may vary.': 0.81
	}
};

const decide = ([passage]: readonly InputContext[], question: Question) => {
	const probability = chances[question.prompt]?.[passage?.value ?? ''] ?? 0;
	return createBoolAnswer(probability);
};

test('cite returns the lines that prove and contradict the statement, most probable first, at 0.75 by default', async () => {
	const provider = new FakeProvider(decide);
	const judgy = new Judgy(provider);

	const citations = await judgy.cite(email, 'The text promises a result.', {
		provesPrompt: 'Does this back it?',
		contradictsPrompt: 'Does this break it?'
	});

	expect(citations).toEqual({
		proves: [
			{ text: 'Guaranteed to double your sales.', start: 38, end: 70, line: 3, probability: 0.93 },
			{ text: 'We promise fast results.', start: 13, end: 37, line: 2, probability: 0.75 }
		],
		contradicts: [{ text: 'Results may vary.', start: 72, end: 89, line: 5, probability: 0.81 }]
	});
	expect(provider.requests).toHaveLength(4);
});
