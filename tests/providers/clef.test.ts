import { expect, spyOn, test } from 'bun:test';
import { context, createJudgy, question } from '../../src/index.ts';
import { action, fakeFetch, png, sent } from './fake.ts';

test('sends a Workers AI request and leaves out images past the fourth', async () => {
	const error = spyOn(console, 'error').mockImplementation(() => {});
	const fetch = fakeFetch(new Response('{}'));
	const ctx = [1, 2, 3, 4, 5].reduce((chain) => chain.image(png), context().text('Hi.'));
	await createJudgy({ fetch }).clef('key', 'clef-flash', 'acct').run(ctx, action);
	const { url, headers, body } = sent(fetch);

	expect(url).toBe(
		'https://api.cloudflare.com/client/v4/accounts/acct/ai/run/@cf/cloudflare/clef-flash'
	);
	expect(headers.Authorization).toBe('Bearer key');
	expect(body.model).toBe('clef-flash');
	expect(body.state).toBe('Hi.');
	expect(body.images).toEqual(Array(4).fill(`data:image/png;base64,${png}`));
	expect(body.questions.q0).toEqual({
		type: 'choice',
		instructions: action.prompt,
		criteria: action.criteria
	});
	expect(error).toHaveBeenCalledTimes(1);
	error.mockRestore();
});

test('fails every answer when the envelope reports a failure', async () => {
	const envelope = {
		result: null,
		success: false,
		errors: [{ code: 5007, message: 'No such model' }]
	};
	const fetch = fakeFetch(Response.json(envelope));
	const ctx = context().text('Hi.');
	const answer = await createJudgy({ fetch }).clef('key', 'clef', 'acct').run(ctx, action);

	expect(answer.ok).toBe(false);
	expect(answer).toMatchObject({ error: { message: expect.stringContaining('No such model') } });
});

test('leaves out an image over 4 MiB and keeps the rest of the context', async () => {
	const error = spyOn(console, 'error').mockImplementation(() => {});
	const big = png + 'A'.repeat(5_592_408 - png.length); // just over 4 MiB once decoded
	const fetch = fakeFetch(new Response('{}'));
	const ctx = context().text('Hi.').image(big).image(png);
	await createJudgy({ fetch }).clef('key', 'clef', 'acct').run(ctx, action);

	expect(sent(fetch).body.images).toEqual([`data:image/png;base64,${png}`]);
	expect(error).toHaveBeenCalledTimes(1);
	error.mockRestore();
});

test('throws before sending more than 64 questions', async () => {
	const fetch = fakeFetch();
	const many = Array.from({ length: 65 }, (_, index) => question(`q${index}`).ask('Q?').bool());
	const run = createJudgy({ fetch }).clef('key', 'clef', 'acct').run(context().text('Hi.'), many);

	await expect(run).rejects.toThrow('at most 64 questions');
	expect(fetch).not.toHaveBeenCalled();
});
