import { expect, test } from 'bun:test';
import { Judgy } from '../../index.ts';
import { fake, tickets } from '../fake.ts';

test('sorts the items by the criterion, best first', async () => {
	const urgent = (probability: number) => ({ value: probability >= 0.5, probability });
	const provider = fake({
		[tickets.t1]: urgent(0.8),
		[tickets.t2]: urgent(0.05),
		[tickets.t3]: urgent(0.99)
	});
	expect(await new Judgy(provider).rank(tickets, 'Needs an answer today.')).toEqual([
		['t3', 'Site is down!'],
		['t1', 'The mug arrived cracked.'],
		['t2', 'Love it!']
	]);
});

test('sorts the options against one text, most fitting first', async () => {
	const probabilities = { billing: 0.02, damage: 0.9, delay: 0.08 };
	const damage = { value: 'damage', probability: 0.9, probabilities };
	const judgy = new Judgy(fake({ [tickets.t1]: damage }));
	expect(await judgy.rank(tickets.t1, ['billing', 'damage', 'delay'])).toEqual([
		'damage',
		'delay',
		'billing'
	]);
});
