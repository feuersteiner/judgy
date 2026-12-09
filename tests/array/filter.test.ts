import { expect, test } from 'bun:test';
import { Judgy } from '../../index.ts';
import { createBoolAnswer, decideByText, FakeProvider, tickets } from '../fake.ts';

const unhappiness = {
	[tickets.t1]: createBoolAnswer(0.98),
	[tickets.t2]: { refused: 'Not sure.' },
	[tickets.t3]: createBoolAnswer(0.7)
};

test('filter keeps the items at or above yes and drops a refused one', async () => {
	const provider = new FakeProvider(decideByText(unhappiness));
	const judgy = new Judgy(provider);

	const unhappy = await judgy.filter(tickets, 'The customer is unhappy.');

	expect(unhappy).toEqual({ t1: 'The mug arrived cracked.', t3: 'Site is down!' });
});
