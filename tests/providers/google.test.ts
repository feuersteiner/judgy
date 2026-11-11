import { expect, test } from 'bun:test';
import { context, createJudgy, question } from '../../src/index.ts';
import { fakeFetch, fraud, png, sent } from './fake.ts';

const route = question('route').ask('Which team?').choice('billing', 'technical');

test('sends a Gemini Decisions request', async () => {
	const fetch = fakeFetch(new Response('{}'));
	const ctx = context().text('First.').text('Second.').image(png);
	await createJudgy({ fetch }).google('key', 'gemini-decision-1').run(ctx, [fraud, route]);
	const { url, headers, body } = sent(fetch);

	expect(url).toBe('https://generativelanguage.googleapis.com/v1beta/decisions');
	expect(headers['x-goog-api-key']).toBe('key');
	expect(body).toEqual({
		model: 'gemini-decision-1',
		input: [
			{ type: 'text', text: 'First.' },
			{ type: 'text', text: '\n\nSecond.' },
			{ type: 'image', data: png, mime_type: 'image/png' }
		],
		questions: {
			q0: {
				type: 'noul',
				instructions: fraud.prompt,
				criteria: {
					true_description: fraud.criteria?.true,
					false_description: fraud.criteria?.false
				}
			},
			q1: { type: 'choice', instructions: 'Which team?', criteria: { billing: '', technical: '' } }
		}
	});
});

test('fails every answer when the request is blocked', async () => {
	const blocked = { answers: {}, prompt_feedback: { block_reason: 'safety' } };
	const fetch = fakeFetch(Response.json(blocked));
	const ctx = context().text('Hello.');
	const answer = await createJudgy({ fetch }).google('key', 'gemini-decision-1').run(ctx, fraud);

	expect(answer).toMatchObject({
		ok: false,
		error: { message: 'google blocked the request: safety' }
	});
});

test('puts the error message in the failure', async () => {
	const error = { error: { code: 'safety', message: 'Request blocked.' } };
	const fetch = fakeFetch(Response.json(error, { status: 400 }));
	const ctx = context().text('Hello.');
	const answer = await createJudgy({ fetch }).google('key', 'gemini-decision-1').run(ctx, fraud);

	expect(answer).toMatchObject({
		ok: false,
		error: { status: 400, message: 'google responded with HTTP 400: Request blocked.' }
	});
});
