import { expect, mock, test } from 'bun:test';
import { Judgy } from '../../index.ts';
import type { Provider } from '../../index.ts';
import { tickets } from '../fake.ts';

const fits = (...chances: number[]) => {
	const answers = chances.map((probability) => ({ value: probability >= 0.5, probability }));
	return {
		name: 'fake',
		answer: mock<Provider['answer']>(async (_, questions) => ({
			answers: Object.fromEntries(Object.keys(questions).map((key, at) => [key, answers[at]!]))
		}))
	};
};

test('keeps every item that fits, best first, in one request', async () => {
	const provider = fits(0.8, 0.1, 0.95);
	expect(
		await new Judgy(provider).findAll(tickets, 'Something went wrong for the customer.')
	).toEqual([
		['t3', 'Site is down!'],
		['t1', 'The mug arrived cracked.']
	]);
	expect(provider.answer).toHaveBeenCalledTimes(1);
});

test('is empty when no item fits', async () => {
	const judgy = new Judgy(fits(0.1, 0.2, 0.3));
	expect(await judgy.findAll(tickets, 'A question about an invoice.')).toEqual([]);
});
