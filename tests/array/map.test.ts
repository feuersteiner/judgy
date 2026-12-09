import { expect, test } from 'bun:test';
import { createBoolQuestion, InputContextTypeEnum, Judgy, QuestionKindEnum } from '../../index.ts';
import { createBoolAnswer, decideByText, FakeProvider, tickets } from '../fake.ts';

const unhappiness = {
	[tickets.t1]: createBoolAnswer(0.98),
	[tickets.t2]: createBoolAnswer(0.02),
	[tickets.t3]: createBoolAnswer(0.9)
};

test('map asks the question in one request per item and answers by key', async () => {
	const provider = new FakeProvider(decideByText(unhappiness));
	const judgy = new Judgy(provider);
	const question = createBoolQuestion('Is the customer unhappy?');

	const answers = await judgy.map(tickets, question);

	expect(answers).toEqual({
		t1: { kind: QuestionKindEnum.Bool, value: true, probability: 0.98 },
		t2: { kind: QuestionKindEnum.Bool, value: false, probability: 0.02 },
		t3: { kind: QuestionKindEnum.Bool, value: true, probability: 0.9 }
	});
	const sentContexts = provider.requests.map(({ context }) => context);
	expect(sentContexts).toEqual([
		[{ type: InputContextTypeEnum.Text, value: 'The mug arrived cracked.' }],
		[{ type: InputContextTypeEnum.Text, value: 'Love it!' }],
		[{ type: InputContextTypeEnum.Text, value: 'Site is down!' }]
	]);
	const sentQuestions = provider.requests.map(({ questions }) => Object.values(questions));
	expect(sentQuestions).toEqual([[question], [question], [question]]);
});
