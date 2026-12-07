import { expect, test } from 'bun:test';
import { Judgy } from '../../index.ts';
import { answering, tickets } from '../fake.ts';

const fits = (...chances: number[]) =>
	answering((_, at) => ({ value: chances[at]! >= 0.5, probability: chances[at]! }));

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

test('is empty when no item fits or all are refused, and sends nothing without items', async () => {
	const provider = fits(0.1, 0.2, 0.3);
	const judgy = new Judgy(provider);
	expect(await judgy.findAll(tickets, 'A question about an invoice.')).toEqual([]);
	const refusing = new Judgy(answering(() => ({ refused: 'safety' })));
	expect(await refusing.findAll(tickets, 'Something went wrong.')).toEqual([]);
	expect(await judgy.findAll({}, 'A question about an invoice.')).toEqual([]);
	expect(provider.answer).toHaveBeenCalledTimes(1);
});
