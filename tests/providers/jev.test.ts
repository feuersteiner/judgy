import { afterEach, expect, mock, spyOn, test } from 'bun:test';
import { Judgy } from '../../index.ts';

const png = 'iVBORw0KGgoAAAANSUhEUg==';

const respond = (body: unknown, status = 200) =>
	spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(body, { status }));

const sent = (fetch: ReturnType<typeof respond>) => {
	const [url, init] = fetch.mock.calls[0] ?? [];
	return { url, headers: init?.headers, body: JSON.parse(`${init?.body}`) };
};

afterEach(() => mock.restore());

const ticket = (log?: () => void) =>
	Judgy.jev('key', 'jev-latest', { log })
		.context('The mug arrived cracked.')
		.bool('damaged', 'Damaged?')
		.choice('action', 'Action?', ['approve', 'reject'])
		.score('urgency', 'Urgency?', ['low', 'high'])
		.run();

test('sends a System One request and reads its answers', async () => {
	const fetch = respond({
		answers: {
			q0: { type: 'noul', noul: 0.97 },
			q1: { type: 'choice', choice: 'approve', probabilities: { approve: 0.93, reject: 0.07 } },
			q2: { type: 'score', score: 0.8, probabilities: { 0: 0.2, 1: 0.8 } }
		},
		usage: { input_tokens: 120, output_tokens: 3 }
	});
	const log = mock();
	expect(await ticket(log)).toEqual({
		damaged: { value: true, probability: 0.97 },
		action: { value: 'approve', probability: 0.93, probabilities: { approve: 0.93, reject: 0.07 } },
		urgency: { value: 1, probability: 0.8 }
	});
	expect(log).toHaveBeenCalledWith(expect.objectContaining({ tokens: 123 }));
	expect(sent(fetch)).toEqual({
		url: 'https://api.typesafe.ai/v1/systemone',
		headers: { 'Content-Type': 'application/json', Authorization: 'Bearer key' },
		body: {
			model: 'jev-latest',
			state: 'The mug arrived cracked.',
			questions: {
				q0: { type: 'noul', instructions: 'Damaged?' },
				q1: { type: 'choice', instructions: 'Action?', criteria: { approve: null, reject: null } },
				q2: { type: 'score', instructions: 'Urgency?', criteria: ['low', 'high'] }
			}
		}
	});
});

test('sends an image as an asset and reads a box', async () => {
	const box = { top: 0.2, bottom: 0.66, left: 0.19, right: 0.68 };
	const fetch = respond({ answers: { q0: { type: 'box', box, confidence: null } } });
	const { mug } = await Judgy.jev('key', 'jev-latest')
		.context('Find the mug.')
		.image(png)
		.box('mug', 'Where is the mug?')
		.run();
	expect(mug).toEqual({ value: box, probability: NaN });
	const { headers, body } = sent(fetch);
	const [, placeholder] = body.state;
	expect(headers).toMatchObject({ 'TypeSafe-Danger-Zone-Images': 'true' });
	expect(body).toMatchObject({
		state: ['Find the mug.', placeholder],
		questions: { q0: { type: 'box', instructions: 'Where is the mug?' } },
		assets: { [placeholder]: { type: 'image', format: 'png', data_base64: png } }
	});
});

test('rejects an HTTP error with its status', async () => {
	respond({ detail: 'Invalid key.' }, 401);
	await expect(ticket()).rejects.toMatchObject({ name: 'JudgyError', status: 401 });
});
