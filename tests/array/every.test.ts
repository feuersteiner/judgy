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

test('every is false when one item fails and true when all pass', async () => {
	const oneFails = createJudgy(0.9, 0.6, 0.8);
	const allPass = createJudgy(0.9, 0.7, 0.8);

	const everyWithOneFailing = await oneFails.every(tickets, 'The ticket is in English.');
	const everyWithAllPassing = await allPass.every(tickets, 'The ticket is in English.');

	expect(everyWithOneFailing).toBe(false);
	expect(everyWithAllPassing).toBe(true);
});
