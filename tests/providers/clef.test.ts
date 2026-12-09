import { afterEach, expect, test } from 'bun:test';
import { Judgy, QuestionKindEnum } from '../../index.ts';
import { tickets } from '../fake.ts';
import { restoreFetch, stubFetch } from '../fetch.ts';

afterEach(restoreFetch);

const reply = {
	result: {
		answers: {
			q0: { type: 'noul', noul: 0.97 },
			q1: { type: 'choice', choice: 'refund', probabilities: { refund: 0.93, reject: 0.07 } }
		},
		usage: { input_tokens: 120, output_tokens: 0 }
	},
	success: true
};

test('clef posts a SystemOne request to Workers AI with a Bearer key and reads its answers', async () => {
	const url = 'https://api.cloudflare.com/client/v4/accounts/account-id/ai/run/@cf/cloudflare/clef';
	const calls = stubFetch(url, reply);
	const judgy = Judgy.clef('cloudflare-key', 'clef', 'account-id');

	const answers = await judgy
		.chain()
		.text(tickets.t1)
		.bool('damaged', 'Is the item damaged?')
		.choice('action', 'What should we do?', { refund: 'Refund it.', reject: '' })
		.run();

	expect(calls).toEqual([
		{
			url: 'https://api.cloudflare.com/client/v4/accounts/account-id/ai/run/@cf/cloudflare/clef',
			headers: { 'Content-Type': 'application/json', Authorization: 'Bearer cloudflare-key' },
			body: {
				model: 'clef',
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
