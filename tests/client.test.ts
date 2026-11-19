import { expect, mock, test } from 'bun:test';
import { context, createJudgy, JudgyError } from '../src/index.ts';
import { action, fakeFetch, fraud, urgency } from './providers/fake.ts';
import type { BoolAnswer, Fetch } from '../src/index.ts';

const ctx = context().text('The mug arrived cracked.');
const noul = (noul: number) => ({ type: 'noul', noul });

test('one question resolves to its answer, several to a record by id', async () => {
	const fetch = fakeFetch(
		Response.json({ answers: { q0: noul(0.2) } }),
		Response.json({ answers: { q0: noul(0.2), q1: noul(0.8) } })
	);
	const judgy = createJudgy({ fetch }).jev('key', 'jev-latest');
	const other = { ...fraud, id: 'other' as const };

	expect(await judgy.run(ctx, fraud)).toMatchObject({ ok: true, value: false });
	const answers = await judgy.run(ctx, [fraud, other]);
	expect(answers.other).toMatchObject({ ok: true, value: true, probability: 0.8 });
});

test('reordering the array after run() starts cannot swap answers', async () => {
	const fetch = fakeFetch(Response.json({ answers: { q0: noul(0.9), q1: noul(0.1) } }));
	const questions = [fraud, { ...fraud, id: 'other' as const }];
	const pending = createJudgy({ fetch }).jev('key', 'jev-latest').run(ctx, questions);
	questions.reverse();
	const answers = await pending;

	expect(answers.fraud).toMatchObject({ value: true });
	expect(answers.other).toMatchObject({ value: false });
});

test('duplicate ids and empty runs throw before any request', async () => {
	const fetch = fakeFetch();
	const judgy = createJudgy({ fetch }).jev('key', 'jev-latest');

	await expect(judgy.run(ctx, [fraud, fraud])).rejects.toThrow(JudgyError);
	await expect(judgy.run(ctx, [])).rejects.toThrow('at least one question');
	expect(fetch).not.toHaveBeenCalled();
});

test('a network failure fails every answer with the same error', async () => {
	const fetch = mock<Fetch>().mockRejectedValue(new TypeError('offline'));
	const answers = await createJudgy({ fetch }).luna('k', 'gpt-6-luna').run(ctx, [fraud, urgency]);
	const errors = [answers.fraud, answers.urgency].map((answer) => !answer.ok && answer.error);

	expect(errors[0]).toMatchObject({ cause: new TypeError('offline') });
	expect(errors[1]).toBe(errors[0]);
});

test('a 200 response that is not JSON fails every answer', async () => {
	const fetch = fakeFetch(new Response('<html>'));
	const answer = await createJudgy({ fetch }).jev('key', 'jev-latest').run(ctx, action);

	expect(answer).toMatchObject({
		ok: false,
		error: { message: 'jev returned a response that is not JSON.' }
	});
});

test('answers are typed from the questions', async () => {
	const fetch = fakeFetch(new Response('{}'), new Response('{}'));
	const judgy = createJudgy({ fetch }).jev('key', 'jev-latest');
	const answers = await judgy.run(ctx, [action, fraud]);
	const some = await judgy.run(ctx, [action, fraud].slice(0, 1));

	if (answers.action.ok) {
		const value: 'approve' | 'reject' = answers.action.value;
		expect(value).toBeDefined();
	}
	if (answers.fraud.ok) expect<boolean>(answers.fraud.value).toBeBoolean();
	// @ts-expect-error: urgency was not asked
	expect(answers.urgency).toBeUndefined();
	// @ts-expect-error: an array that isn't a literal may leave any id out
	const missing: BoolAnswer = some.fraud;
	expect(missing).toBeUndefined();
});
