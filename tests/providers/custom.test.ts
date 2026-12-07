import { afterEach, expect, mock, spyOn, test } from 'bun:test';
import { Judgy } from '../../index.ts';
import type { CustomConfig } from '../../index.ts';

const respond = (body: unknown, status = 200) =>
	spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(body, { status }));

const sent = (fetch: ReturnType<typeof respond>) => {
	const [url, init] = fetch.mock.calls[0] ?? [];
	return { url, headers: init?.headers, body: JSON.parse(`${init?.body}`) };
};

afterEach(() => mock.restore());

const ticket = (config: CustomConfig) =>
	Judgy.custom(config)
		.context('The mug arrived cracked.')
		.bool('damaged', 'Damaged?')
		.choice('action', 'Action?', ['approve', 'reject'])
		.run();

const answers = {
	damaged: { value: true, probability: 0.97 },
	action: {
		value: 'approve' as const,
		probability: 0.93,
		probabilities: { approve: 0.93, reject: 0.07 }
	}
};

test('sends the systemone format to your endpoint, headers last', async () => {
	const fetch = respond({
		answers: {
			q0: { type: 'noul', noul: 0.97 },
			q1: { type: 'choice', choice: 'approve', probabilities: { approve: 0.93, reject: 0.07 } }
		}
	});
	const url = 'http://localhost:8000/v1/systemone';
	const headers = { Authorization: 'Token mine', 'X-Team': 'support' };
	expect(await ticket({ url, model: 'mine', key: 'key', headers, format: 'systemone' })).toEqual(
		answers
	);
	expect(sent(fetch)).toMatchObject({
		url,
		headers: { 'Content-Type': 'application/json', ...headers },
		body: { model: 'mine', state: 'The mug arrived cracked.', questions: { q0: { type: 'noul' } } }
	});
});

test('sends the luna format to your endpoint', async () => {
	const fetch = respond({
		answers: [
			{ type: 'predicate', name: 'q0', probability: 0.97 },
			{
				type: 'choice',
				name: 'q1',
				probabilities: [
					{ value: 'approve', probability: 0.93 },
					{ value: 'reject', probability: 0.07 }
				]
			}
		]
	});
	const url = 'http://localhost:8000/v1/decisions';
	expect(await ticket({ url, model: 'mine', key: 'key', format: 'luna' })).toEqual(answers);
	expect(sent(fetch)).toMatchObject({
		url,
		headers: { 'Content-Type': 'application/json', Authorization: 'Bearer key' },
		body: { model: 'mine', questions: [{ type: 'predicate', name: 'q0' }, { type: 'choice' }] }
	});
});

test('rejects an HTTP error with its status', async () => {
	respond({ detail: 'Not found.' }, 404);
	const config = { url: 'http://localhost:8000', model: 'mine', format: 'luna' } as const;
	await expect(ticket(config)).rejects.toMatchObject({ name: 'JudgyError', status: 404 });
});
