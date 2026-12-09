import { afterEach, expect, test } from 'bun:test';
import { Judgy, QuestionKindEnum } from '../../index.ts';
import { tickets } from '../fake.ts';
import { restoreFetch, stubFetch } from '../fetch.ts';

afterEach(restoreFetch);

const reply = {
	answers: {
		q0: { type: 'noul', noul: 0.97 },
		q1: { type: 'choice', choice: 'refund', probabilities: { refund: 0.93, reject: 0.07 } }
	},
	usage: { input_tokens: 120, output_tokens: 3 }
};

test('jev posts a SystemOne request with a Bearer key and reads its answers', async () => {
	const calls = stubFetch('https://api.typesafe.ai/v1/systemone', reply);
	const judgy = Judgy.jev('jev-key', 'jev-latest');

	const answers = await judgy
		.chain()
		.text(tickets.t1)
		.bool('damaged', 'Is the item damaged?')
		.choice('action', 'What should we do?', { refund: 'Refund it.', reject: '' })
		.run();

	expect(calls).toEqual([
		{
			url: 'https://api.typesafe.ai/v1/systemone',
			headers: {
				'Content-Type': 'application/json',
				Authorization: 'Bearer jev-key',
				'TypeSafe-Danger-Zone-Images': 'true'
			},
			body: {
				model: 'jev-latest',
				state: 'The mug arrived cracked.',
				questions: {
					q0: { type: 'noul', instructions: 'Is the item damaged?' },
					q1: {
						type: 'choice',
						instructions: 'What should we do?',
						criteria: { refund: 'Refund it.', reject: null }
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
