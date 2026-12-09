import { afterEach, expect, test } from 'bun:test';
import { Judgy, QuestionKindEnum } from '../../index.ts';
import { tickets } from '../fake.ts';
import { restoreFetch, stubFetch } from '../fetch.ts';

afterEach(restoreFetch);

const reply = {
	answers: {
		q0: { type: 'noul', noul: 0.97, confidence: 0.97 },
		q1: { type: 'choice', choice: 'refund', probabilities: { refund: 0.93, reject: 0.07 } }
	},
	usage: { total_input_tokens: 120, total_output_tokens: 0, total_tokens: 120 }
};

test('google posts a decisions request with an x-goog-api-key and reads its answers', async () => {
	const calls = stubFetch('https://generativelanguage.googleapis.com/v1beta/decisions', reply);
	const judgy = Judgy.google('google-key', 'gemini-decision-1');

	const answers = await judgy
		.chain()
		.text(tickets.t1)
		.bool('damaged', 'Is the item damaged?')
		.choice('action', 'What should we do?', { refund: 'Refund it.', reject: '' })
		.run();

	expect(calls).toEqual([
		{
			url: 'https://generativelanguage.googleapis.com/v1beta/decisions',
			headers: { 'Content-Type': 'application/json', 'x-goog-api-key': 'google-key' },
			body: {
				model: 'gemini-decision-1',
				input: [{ type: 'text', text: 'The mug arrived cracked.' }],
				questions: {
					q0: { type: 'noul', instructions: 'Is the item damaged?' },
					q1: {
						type: 'choice',
						instructions: 'What should we do?',
						criteria: { refund: 'Refund it.', reject: '' }
					}
				}
			}
		}
	]);
	expect(answers).toEqual({
		damaged: { kind: QuestionKindEnum.Bool, value: true, probability: 0.97 },
		action: {
			kind: QuestionKindEnum.Choice,
			value: 'refund',
			probability: 0.93,
			probabilities: { refund: 0.93, reject: 0.07 }
		}
	});
});
