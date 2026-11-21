import { expect, test } from 'bun:test';
import { context, createJudgy } from '../../src/index.ts';
import { action, fakeFetch, fraud, png, sent, urgency } from './fake.ts';

const ctx = context().text('The mug arrived cracked.');

test('sends a System One request', async () => {
	const fetch = fakeFetch(new Response('{}'));
	await createJudgy({ fetch }).jev('key', 'jev-latest').run(ctx, [fraud, action, urgency]);
	const { url, headers, body } = sent(fetch);

	expect(url).toBe('https://api.typesafe.ai/v1/systemone');
	expect(headers).toEqual({ 'Content-Type': 'application/json', Authorization: 'Bearer key' });
	expect(body).toEqual({
		model: 'jev-latest',
		state: 'The mug arrived cracked.',
		questions: {
			q0: { type: 'noul', instructions: fraud.prompt, criteria: fraud.criteria },
			q1: { type: 'choice', instructions: action.prompt, criteria: action.criteria },
			q2: { type: 'score', instructions: urgency.prompt, criteria: urgency.levels }
		}
	});
});

test('sends images as assets named in the state, with the images header', async () => {
	const fetch = fakeFetch(new Response('{}'));
	await createJudgy({ fetch }).jev('key', 'jev-latest').run(ctx.image(png), fraud);
	const { headers, body } = sent(fetch);
	const [text, reference] = body.state;

	expect(headers['TypeSafe-Danger-Zone-Images']).toBe('true');
	expect(text).toBe('The mug arrived cracked.');
	expect(body.assets).toEqual({
		[reference]: { type: 'image', format: 'png', data_base64: png }
	});
});

test('reads choice and score answers, and fails only a malformed one', async () => {
	const choice = {
		type: 'choice',
		choice: 'approve',
		confidence: 0.6,
		probabilities: { approve: 0.8, reject: 0.2 }
	};
	const probabilities = { 0: 0.2, 1: 0.3, 2: 0.5 };
	const score = { type: 'score', score: 42, confidence: 0.5, probabilities };
	const fetch = fakeFetch(Response.json({ answers: { q0: choice, q1: score } }));
	const answers = await createJudgy({ fetch }).jev('key', 'jev-latest').run(ctx, [action, urgency]);

	expect(answers.action).toEqual({
		ok: true,
		value: 'approve',
		confidence: 0.6,
		probabilities: { approve: 0.8, reject: 0.2 },
		raw: choice
	});
	expect(answers.urgency).toMatchObject({
		ok: false,
		error: { message: expect.stringContaining('between 0 and 2') }
	});
});

test('fails a choice whose probabilities do not sum to 1', async () => {
	const choice = {
		type: 'choice',
		choice: 'approve',
		confidence: 1,
		probabilities: { approve: 1, reject: 1 }
	};
	const fetch = fakeFetch(Response.json({ answers: { q0: choice } }));
	const answer = await createJudgy({ fetch }).jev('key', 'jev-latest').run(ctx, action);

	expect(answer).toMatchObject({
		ok: false,
		error: { message: expect.stringContaining('sum to 1') }
	});
});
