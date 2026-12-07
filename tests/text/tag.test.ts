import { expect, mock, test } from 'bun:test';
import { Judgy } from '../../index.ts';
import type { Provider } from '../../index.ts';

const text = 'The mug arrived cracked and a week late.';
const tags = {
	damage: 'The item arrived broken.',
	delay: 'The item arrived late.',
	billing: 'About a charge or a refund.'
};

const applies = (...chances: number[]) => {
	const answers = chances.map((probability) => ({ value: probability >= 0.5, probability }));
	return {
		name: 'fake',
		answer: mock<Provider['answer']>(async (_, questions) => ({
			answers: Object.fromEntries(Object.keys(questions).map((key, at) => [key, answers[at]!]))
		}))
	};
};

test('names the tags that apply, in the order given, in one request', async () => {
	const provider = applies(0.9, 0.95, 0.03);
	expect(await new Judgy(provider).tag(text, tags)).toEqual(['damage', 'delay']);
	expect(provider.answer).toHaveBeenCalledTimes(1);
});

test('is empty when no tag applies', async () => {
	expect(await new Judgy(applies(0.1, 0.2, 0.05)).tag(text, tags)).toEqual([]);
});
