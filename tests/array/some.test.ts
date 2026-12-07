import { expect, test } from 'bun:test';
import { Judgy } from '../../index.ts';
import { fake, tickets } from '../fake.ts';

test('is true when the predicate is yes for one item', async () => {
	expect(await new Judgy(fake()).some(tickets, 'The customer is unhappy.')).toBe(true);
});

test('is false when the predicate is yes for no item', async () => {
	expect(await new Judgy(fake()).some({ t2: tickets.t2 }, 'The customer is unhappy.')).toBe(false);
});
