import { afterEach, expect, mock, spyOn, test } from 'bun:test';
import { Judgy } from '../../index.ts';

const respond = (body: unknown, status = 200) =>
	spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(body, { status }));

const sent = (fetch: ReturnType<typeof respond>) => {
	const [url, init] = fetch.mock.calls[0] ?? [];
	return { url, headers: init?.headers, body: JSON.parse(`${init?.body}`) };
};

afterEach(() => mock.restore());

const ticket = (log?: () => void) =>
	Judgy.luna('key', 'gpt-6-luna', { log })
		.context('The mug arrived cracked.')
		.bool('damaged', 'Damaged?')
		.choice('action', 'Action?', ['approve', 'reject'])
		.score('urgency', 'Urgency?', ['low', 'high'])
		.run();

test('sends a Decisions request and reads its answers', async () => {
	const choices = [
		{ value: 'approve', probability: 0.93 },
		{ value: 'reject', probability: 0.07 }
	];
	const levels = [
		{ value: 0, label: 'low', probability: 0.2 },
		{ value: 1, label: 'high', probability: 0.8 }
	];
	const fetch = respond({
		answers: [
			{ type: 'predicate', name: 'q0', probability: 0.97 },
			{ type: 'choice', name: 'q1', choice: 'approve', probabilities: choices },
			{ type: 'score', name: 'q2', score: 0.8, probabilities: levels }
		],
		usage: { input_tokens: 120, output_tokens: 0, total_tokens: 120 }
	});
	const log = mock();
	expect(await ticket(log)).toEqual({
		damaged: { value: true, probability: 0.97 },
		action: { value: 'approve', probability: 0.93, probabilities: { approve: 0.93, reject: 0.07 } },
		urgency: { value: 1, probability: 0.8 }
	});
	expect(log).toHaveBeenCalledWith(expect.objectContaining({ tokens: 120 }));
	expect(sent(fetch)).toEqual({
		url: 'https://api.openai.com/v1/decisions',
		headers: { 'Content-Type': 'application/json', Authorization: 'Bearer key' },
		body: {
			model: 'gpt-6-luna',
			input: [
				{ role: 'user', content: [{ type: 'input_text', text: 'The mug arrived cracked.' }] }
			],
			questions: [
				{ type: 'predicate', name: 'q0', instructions: 'Damaged?' },
				{
					type: 'choice',
					name: 'q1',
					instructions: 'Action?',
					choices: choices.map(({ value }) => ({ value }))
				},
				{
					type: 'score',
					name: 'q2',
					instructions: 'Urgency?',
					levels: [{ label: 'low' }, { label: 'high' }]
				}
			]
		}
	});
});

test('rejects an HTTP error with its status', async () => {
	respond({ error: { message: 'Invalid key.' } }, 401);
	await expect(ticket()).rejects.toMatchObject({ name: 'JudgyError', status: 401 });
});
