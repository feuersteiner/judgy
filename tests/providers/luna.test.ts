import { expect, test } from 'bun:test';
import { context, createJudgy, question } from '../../src/index.ts';
import { action, fakeFetch, fraud, jpeg, sent, urgency } from './fake.ts';

const ctx = context().text('The mug arrived cracked.');
const damaged = question('damaged').ask('Was it damaged?').bool();
const luna = (fetch: ReturnType<typeof fakeFetch>) =>
	createJudgy({ fetch }).luna('key', 'gpt-6-luna');

test('sends an OpenAI Decisions request', async () => {
	const fetch = fakeFetch(new Response('{}'));
	await luna(fetch).run(ctx, [damaged, fraud, action, urgency]);
	const { url, headers, body } = sent(fetch);
	const [predicate, truth, choice, score] = body.questions;

	expect(url).toBe('https://api.openai.com/v1/decisions');
	expect(headers.Authorization).toBe('Bearer key');
	expect(body.input).toBe('The mug arrived cracked.');
	expect(predicate).toEqual({ type: 'predicate', name: 'damaged', instructions: damaged.prompt });
	expect(truth).toMatchObject({ type: 'choice', name: 'fraud' });
	expect(truth.choices).toEqual([
		{ value: true, description: fraud.criteria?.true },
		{ value: false, description: fraud.criteria?.false }
	]);
	expect(choice.choices).toEqual([
		{ value: 'approve', description: 'The damage is clear.' },
		{ value: 'reject', description: 'No damage is visible.' }
	]);
	expect(score).toMatchObject({
		type: 'score',
		levels: urgency.levels.map((label) => ({ label }))
	});
});

test('sends images as data URLs inside one user message', async () => {
	const fetch = fakeFetch(new Response('{}'));
	await luna(fetch).run(ctx.image(jpeg), damaged);

	expect(sent(fetch).body.input).toEqual([
		{
			role: 'user',
			content: [
				{ type: 'input_text', text: 'The mug arrived cracked.' },
				{ type: 'input_image', image_url: `data:image/jpeg;base64,${jpeg}` }
			]
		}
	]);
});

test('matches answers by name, and a refusal or a missing answer fails only its question', async () => {
	const truth = [true, false].map((value, index) => ({ value, probability: [0.3, 0.7][index] }));
	const levels = [0.1, 0.2, 0.7].map((probability, value) => ({ value, label: '', probability }));
	const answers = [
		{ type: 'score', name: 'urgency', score: 1.6, confidence: 0.5, probabilities: levels },
		{ type: 'refusal', name: 'damaged' },
		{ type: 'choice', name: 'fraud', choice: false, confidence: 0.4, probabilities: truth }
	];
	const asked = [damaged, fraud, urgency, action] as const;
	const result = await luna(fakeFetch(Response.json({ answers }))).run(ctx, asked);

	expect(result.damaged).toMatchObject({
		error: { message: 'luna declined to answer "damaged".' }
	});
	expect(result.fraud).toMatchObject({ ok: true, value: false, probability: 0.3 });
	expect(result.urgency).toMatchObject({ ok: true, value: 1.6, probabilities: [0.1, 0.2, 0.7] });
	expect(result.action).toMatchObject({
		ok: false,
		error: { message: expect.stringContaining('got 0') }
	});
});
