import { expect, test } from 'bun:test';
import { Judgy } from '../../index.ts';
import { answering, tickets } from '../fake.ts';

const third = (fits: number) =>
	answering((question) =>
		question.kind === 'choice'
			? { value: Object.keys(question.options)[2], probability: 0.9 }
			: { value: fits >= 0.5, probability: fits }
	);

test('picks the item that fits best, in one request', async () => {
	const provider = third(0.92);
	expect(await new Judgy(provider).find(tickets, 'A problem with the website.')).toEqual([
		't3',
		'Site is down!'
	]);
	expect(provider.answer).toHaveBeenCalledTimes(1);
});

test('is undefined when no item fits or it is refused, and sends nothing without items', async () => {
	const provider = third(0.04);
	const judgy = new Judgy(provider);
	expect(await judgy.find(tickets, 'A question about an invoice.')).toBeUndefined();
	const refusing = new Judgy(answering(() => ({ refused: 'safety' })));
	expect(await refusing.find(tickets, 'A problem with the website.')).toBeUndefined();
	expect(await judgy.find({}, 'A question about an invoice.')).toBeUndefined();
	expect(provider.answer).toHaveBeenCalledTimes(1);
});
