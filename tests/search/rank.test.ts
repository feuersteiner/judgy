import { expect, test } from 'bun:test';
import { Judgy } from '../../index.ts';
import { createBoolAnswer, decideByText, FakeProvider, tickets } from '../fake.ts';

const urgency = {
	[tickets.t1]: { refused: 'Not sure.' },
	[tickets.t2]: createBoolAnswer(0.1),
	[tickets.t3]: createBoolAnswer(0.95)
};

test('rank returns every item as pairs, most probable first and a refused one last', async () => {
	const provider = new FakeProvider(decideByText(urgency));
	const judgy = new Judgy(provider);

	const ranked = await judgy.rank(tickets, 'Needs an answer today.');

	expect(ranked).toEqual([
		['t3', 'Site is down!'],
		['t2', 'Love it!'],
		['t1', 'The mug arrived cracked.']
	]);
});
