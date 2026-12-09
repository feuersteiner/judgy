import { expect, test } from 'bun:test';
import { InputContextTypeEnum, Judgy, QuestionKindEnum } from '../../index.ts';
import { createBoolAnswer, FakeProvider, tickets } from '../fake.ts';
import type { InputContext, Question } from '../../index.ts';

const decideByPrompt = (context: readonly InputContext[], question: Question) =>
	createBoolAnswer(question.prompt === 'Arrived broken.' ? 0.95 : 0.1);

test('tag returns the names whose description is yes, asked in one request', async () => {
	const provider = new FakeProvider(decideByPrompt);
	const judgy = new Judgy(provider);

	const tags = await judgy.tag(tickets.t1, { damage: 'Arrived broken.', delay: 'Arrived late.' });

	expect(tags).toEqual(['damage']);
	expect(provider.requests).toEqual([
		{
			context: [{ type: InputContextTypeEnum.Text, value: 'The mug arrived cracked.' }],
			questions: {
				damage: { kind: QuestionKindEnum.Bool, prompt: 'Arrived broken.' },
				delay: { kind: QuestionKindEnum.Bool, prompt: 'Arrived late.' }
			}
		}
	]);
});
