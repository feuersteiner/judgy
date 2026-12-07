import { mock } from 'bun:test';
import type { Answer, Provider, Question, TextPart } from '../index.ts';

export const tickets = { t1: 'The mug arrived cracked.', t2: 'Love it!', t3: 'Site is down!' };

const unhappy: Record<string, Answer<unknown>> = {
	[tickets.t1]: { value: true, probability: 0.98 },
	[tickets.t2]: { value: false, probability: 0.02 },
	[tickets.t3]: { value: true, probability: 0.95 }
};

export const fake = () => ({
	name: 'fake',
	answer: mock<Provider['answer']>(async ([part], questions) => ({
		answers: { [Object.keys(questions)[0]!]: unhappy[(part as TextPart).text]! }
	}))
});

export const reply = (answer: (question: Question, index: number) => Answer<unknown>) => ({
	name: 'fake',
	answer: mock<Provider['answer']>(async (_, questions) => ({
		answers: Object.fromEntries(
			Object.entries(questions).map(([key, question], index) => [key, answer(question, index)])
		)
	}))
});
