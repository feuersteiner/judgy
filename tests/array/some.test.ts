import { expect, test } from 'bun:test';
import { Judgy } from '../../index.ts';
import { createBoolAnswer, decideByText, FakeProvider, tickets } from '../fake.ts';

const createJudgy = (first: number, second: number, third: number) => {
	const decide = decideByText({
		[tickets.t1]: createBoolAnswer(first),
		[tickets.t2]: createBoolAnswer(second),
		[tickets.t3]: createBoolAnswer(third)
	});
	return new Judgy(new FakeProvider(decide));
};

test('some is true when one item passes and false when none does', async () => {
	const oneUnhappy = createJudgy(0.1, 0.2, 0.9);
	const noneUnhappy = createJudgy(0.1, 0.2, 0.6);

	const someUnhappy = await oneUnhappy.some(tickets, 'The customer is unhappy.');
	const someStillUnhappy = await noneUnhappy.some(tickets, 'The customer is unhappy.');

	expect(someUnhappy).toBe(true);
	expect(someStillUnhappy).toBe(false);
});
