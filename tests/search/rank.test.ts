import { expect, test } from 'bun:test';
import { Judgy } from '../../index.ts';
import { fake, answering, tickets } from '../fake.ts';

test('sorts the items by the criterion, best first', async () => {
	expect(await new Judgy(fake()).rank(tickets, 'The customer is unhappy.')).toEqual([
		['t1', 'The mug arrived cracked.'],
		['t3', 'Site is down!'],
		['t2', 'Love it!']
	]);
});

test('sorts the options against one text, most fitting first', async () => {
	const probabilities = { billing: 0.02, damage: 0.9, delay: 0.08 };
	const provider = answering(() => ({ value: 'damage', probability: 0.9, probabilities }));
	const judgy = new Judgy(provider);
	expect(await judgy.rank(tickets.t1, { billing: '', damage: '', delay: '' })).toEqual([
		'damage',
		'delay',
		'billing'
	]);
	expect(await judgy.rank(tickets.t1, {})).toEqual([]);
	expect(provider.answer).toHaveBeenCalledTimes(1);
});

test('rejects with the reason when the options are refused', async () => {
	const judgy = new Judgy(answering(() => ({ refused: 'safety' })));
	await expect(judgy.rank(tickets.t1, { billing: '', damage: '' })).rejects.toThrow('safety');
});
