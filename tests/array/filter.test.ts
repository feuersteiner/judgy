import { expect, test } from 'bun:test';
import { Judgy } from '../../index.ts';
import { blocked, fake, tickets } from '../fake.ts';

test('keeps the items where the predicate is yes, never a refused one', async () => {
	const items = { ...tickets, t4: blocked };
	expect(await new Judgy(fake()).filter(items, 'The customer is unhappy.')).toEqual({
		t1: 'The mug arrived cracked.',
		t3: 'Site is down!'
	});
});

test('reads yes from the options', async () => {
	const judgy = new Judgy(fake(), { yes: 0.97 });
	expect(await judgy.filter(tickets, 'The customer is unhappy.')).toEqual({
		t1: 'The mug arrived cracked.'
	});
});
