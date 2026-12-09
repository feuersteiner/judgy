import { afterEach, expect, test } from 'bun:test';
import { Judgy, QuestionKindEnum } from '../../index.ts';
import { tickets } from '../fake.ts';
import { restoreFetch, stubFetch } from '../fetch.ts';

afterEach(restoreFetch);

const reply = {
	answers: [
		{ type: 'predicate', name: 'q0', probability: 0.97 },
		{
			type: 'choice',
			name: 'q1',
			probability: 0.93,
			probabilities: [
				{ value: 'refund', probability: 0.93 },
				{ value: 'reject', probability: 0.07 }
			]
		}
	],
	usage: { input_tokens: 120 }
};

test('luna posts a decisions request with a Bearer key and reads its answers', async () => {
	const calls = stubFetch('https://api.openai.com/v1/decisions', reply);
	const judgy = Judgy.luna('openai-key', 'gpt-6-luna');

	const answers = await judgy
		.chain()
		.text(tickets.t1)
		.bool('damaged', 'Is the item damaged?')
		.choice('action', 'What should we do?', { refund: 'Refund it.', reject: '' })
		.run();

	expect(calls).toEqual([
		{
			url: 'https://api.openai.com/v1/decisions',
			headers: { 'Content-Type': 'application/json', Authorization: 'Bearer openai-key' },
			body: {
				model: 'gpt-6-luna',
				input: [
					{ role: 'user', content: [{ type: 'input_text', text: 'The mug arrived cracked.' }] }
				],
				questions: [
					{ type: 'predicate', name: 'q0', instructions: 'Is the item damaged?' },
					{
						type: 'choice',
						name: 'q1',
						instructions: 'What should we do?',
						choices: [{ value: 'refund', description: 'Refund it.' }, { value: 'reject' }]
					}
				]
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
