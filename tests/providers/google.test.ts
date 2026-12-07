import { afterEach, expect, mock, spyOn, test } from 'bun:test';
import { Judgy } from '../../index.ts';

const jpeg = '/9j/4AAQSkZJRg==';

const respond = (body: unknown, status = 200) =>
	spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(body, { status }));

const sent = (fetch: ReturnType<typeof respond>) => {
	const [url, init] = fetch.mock.calls[0] ?? [];
	return { url, headers: init?.headers, body: JSON.parse(`${init?.body}`) };
};

afterEach(() => mock.restore());

const ticket = (log?: () => void) =>
	Judgy.google('key', 'gemini-decision-1', { log })
		.context('The mug arrived cracked.')
		.image(jpeg)
		.text('Refund?')
		.bool('damaged', 'Damaged?')
		.choice('action', 'Action?', ['approve', 'reject'])
		.score('urgency', 'Urgency?', ['low', 'high'])
		.run();

test('sends a Gemini Decisions request and reads its answers', async () => {
	const fetch = respond({
		answers: {
			q0: { type: 'noul', noul: 0.97, confidence: 0.97 },
			q1: { type: 'choice', choice: 'approve', probabilities: { approve: 0.93, reject: 0.07 } },
			q2: { type: 'score', score: 0.8, probabilities: { 0: 0.2, 1: 0.8 } }
		},
		usage: { total_input_tokens: 300, total_output_tokens: 0, total_tokens: 300 }
	});
	const log = mock();
	expect(await ticket(log)).toEqual({
		damaged: { value: true, probability: 0.97 },
		action: { value: 'approve', probability: 0.93, probabilities: { approve: 0.93, reject: 0.07 } },
		urgency: { value: 1, probability: 0.8 }
	});
	expect(log).toHaveBeenCalledWith(expect.objectContaining({ tokens: 300 }));
	expect(sent(fetch)).toEqual({
		url: 'https://generativelanguage.googleapis.com/v1beta/decisions',
		headers: { 'Content-Type': 'application/json', 'x-goog-api-key': 'key' },
		body: {
			model: 'gemini-decision-1',
			input: [
				{ type: 'text', text: 'The mug arrived cracked.' },
				{ type: 'image', data: jpeg, mime_type: 'image/jpeg' },
				{ type: 'text', text: 'Refund?' }
			],
			questions: {
				q0: { type: 'noul', instructions: 'Damaged?' },
				q1: { type: 'choice', instructions: 'Action?', criteria: { approve: '', reject: '' } },
				q2: { type: 'score', instructions: 'Urgency?', criteria: ['low', 'high'] }
			}
		}
	});
});

test('rejects an HTTP error with its status', async () => {
	respond({ error: { code: 400, message: 'API key not valid.' } }, 400);
	await expect(ticket()).rejects.toMatchObject({ name: 'JudgyError', status: 400 });
});
