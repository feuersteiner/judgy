import { expect, mock, test } from 'bun:test';
import { Judgy } from '../../index.ts';
import type { Provider, Question } from '../../index.ts';
import { tickets } from '../fake.ts';

const third = (fits: number) => {
	const answer = (question: Question) =>
		question.kind === 'choice'
			? { value: question.options[2], probability: 0.9 }
			: { value: fits >= 0.5, probability: fits };
	return {
		name: 'fake',
		answer: mock<Provider['answer']>(async (_, questions) => ({
			answers: Object.fromEntries(Object.entries(questions).map(([key, q]) => [key, answer(q)]))
		}))
	};
};

test('picks the item that fits best, in one request', async () => {
	const provider = third(0.92);
	expect(await new Judgy(provider).find(tickets, 'A problem with the website.')).toEqual([
		't3',
		'Site is down!'
	]);
	expect(provider.answer).toHaveBeenCalledTimes(1);
});

test('is undefined when no item fits', async () => {
	const judgy = new Judgy(third(0.04));
	expect(await judgy.find(tickets, 'A question about an invoice.')).toBeUndefined();
});
