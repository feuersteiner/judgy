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

test('find returns the most probable item at or above yes, or undefined when none reaches it', async () => {
	const websiteJudgy = createJudgy(0.8, 0.1, 0.95);
	const invoiceJudgy = createJudgy(0.6, 0.1, 0.69);

	const website = await websiteJudgy.find(tickets, 'A problem with the website.');
	const invoice = await invoiceJudgy.find(tickets, 'A question about an invoice.');

	expect(website).toEqual(['t3', 'Site is down!']);
	expect(invoice).toBeUndefined();
});
