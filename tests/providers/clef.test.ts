import { expect, mock, test } from 'bun:test';
import { Judgy } from '../../index.ts';
import { respond, sent } from '../fetch.ts';

const png = 'iVBORw0KGgoAAAANSUhEUg==';

const criteria = { approve: 'Refund the order.', reject: null };

const ticket = (log?: () => void) =>
	Judgy.clef('key', 'clef', 'account', { log })
		.context('The mug arrived cracked.')
		.image(png)
		.bool('damaged', 'Damaged?')
		.choice('action', 'Action?', { approve: 'Refund the order.', reject: '' })
		.score('urgency', 'Urgency?', ['low', 'high'])
		.run();

test('sends a Clef request and reads its answers', async () => {
	const fetch = respond({
		result: {
			answers: {
				q0: { type: 'noul', noul: 0.97 },
				q1: { type: 'choice', choice: 'approve', probabilities: { approve: 0.93, reject: 0.07 } },
				q2: { type: 'score', score: 0.8, probabilities: { 0: 0.2, 1: 0.8 } }
			},
			usage: { input_tokens: 400, output_tokens: 0 }
		},
		success: true
	});
	const log = mock();
	expect(await ticket(log)).toEqual({
		damaged: { value: true, probability: 0.97 },
		action: { value: 'approve', probability: 0.93, probabilities: { approve: 0.93, reject: 0.07 } },
		urgency: { value: 1, probability: 0.8 }
	});
	expect(log).toHaveBeenCalledWith(expect.objectContaining({ tokens: 400 }));
	expect(sent(fetch)).toEqual({
		url: 'https://api.cloudflare.com/client/v4/accounts/account/ai/run/@cf/cloudflare/clef',
		headers: { 'Content-Type': 'application/json', Authorization: 'Bearer key' },
		body: {
			model: 'clef',
			state: 'The mug arrived cracked.',
			questions: {
				q0: { type: 'noul', instructions: 'Damaged?' },
				q1: { type: 'choice', instructions: 'Action?', criteria },
				q2: { type: 'score', instructions: 'Urgency?', criteria: ['low', 'high'] }
			},
			images: [`data:image/png;base64,${png}`]
		}
	});
});

test('rejects a box question before sending', async () => {
	const fetch = respond({});
	const run = Judgy.clef('key', 'clef', 'account').context('Mug?').box('mug', 'Where?').run();
	await expect(run).rejects.toThrow('clef cannot answer box questions.');
	expect(fetch).not.toHaveBeenCalled();
});
