import { expect, test } from 'bun:test';
import { context, createJudgy, JudgyError, question } from '../src/index.ts';
import { fakeFetch } from './providers/fake.ts';

// One bool answer of 0.9, in each provider's documented response format.
const jev = { type: 'noul', noul: 0.9 };
const luna = { type: 'predicate', name: 'damaged', probability: 0.9 };
const google = { type: 'noul', noul: 0.9, confidence: 0.9 };
const usage = { input_tokens: 12, output_tokens: 0 };

const providers = [
	['jev', 'jev-latest', jev, { model: 'jev-1.14.0', answers: { q0: jev }, usage }],
	['luna', 'gpt-6-luna', luna, { model: 'gpt-6-luna', answers: [luna], usage }],
	['google', 'gemini-decision-1', google, { answers: { q0: google }, usage }],
	[
		'clef',
		'clef',
		jev,
		{ result: { model: 'clef', answers: { q0: jev }, usage }, success: true, errors: [] }
	]
] as const;

test.each(providers)(
	'%s returns a successful answer and an HTTP error',
	async (provider, model, raw, body) => {
		const fetch = fakeFetch(
			Response.json(body),
			new Response('Service unavailable', { status: 503 })
		);
		const factory = createJudgy({ fetch });
		const client =
			provider === 'clef'
				? factory.clef('test-key', model, 'test-account')
				: factory[provider]('test-key', model);
		const ctx = context().text('The item arrived broken.');
		const damaged = question('damaged').ask('Was the item damaged?').bool();

		const success = await client.run(ctx, damaged);
		const failure = await client.run(ctx, damaged);

		expect(success).toEqual({ ok: true, value: true, probability: 0.9, raw });
		expect(failure).toEqual({ ok: false, error: expect.any(JudgyError) });
		expect(failure).toMatchObject({ error: { status: 503 } });
	}
);
