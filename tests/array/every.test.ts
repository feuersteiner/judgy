import { expect, test } from 'bun:test';
import { Judgy } from '../../index.ts';
import { fake, tickets } from '../fake.ts';

test('is false when the predicate is not yes for one item', async () => {
	expect(await new Judgy(fake()).every(tickets, 'The customer is unhappy.')).toBe(false);
});

test('is true when the predicate is yes for all items', async () => {
	const { t1, t3 } = tickets;
	expect(await new Judgy(fake()).every({ t1, t3 }, 'The customer is unhappy.')).toBe(true);
});
