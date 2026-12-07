import { expect, test } from 'bun:test';
import { JudgyError } from '../../index.ts';
import { runner } from '../../requests/index.ts';
import { answerAll, fake, questions, reply, ticket } from '../fake.ts';

const noWait = async () => {};

test('ask sends the context and questions once and returns the answers by key', async () => {
	const provider = fake([reply]);

	expect(await runner(provider).ask(ticket, questions)).toEqual({ ...reply.answers });
	expect(provider.calls).toEqual([{ context: ticket, questions }]);
});

test('ask keeps only the keys that were asked', async () => {
	const extra = { ...reply, answers: { ...reply.answers, other: reply.answers.damaged! } };

	expect(Object.keys(await runner(fake([extra])).ask(ticket, questions))).toEqual([
		'damaged',
		'action'
	]);
});

test('ask throws before sending when there are no questions', async () => {
	const provider = fake([reply]);

	await expect(runner(provider).ask(ticket, {})).rejects.toThrow(JudgyError);
	expect(provider.calls).toHaveLength(0);
});

test('ask throws before sending past maxQuestions, and sends at maxQuestions', async () => {
	const provider = fake([answerAll], { maxQuestions: 1 });
	const run = runner(provider);

	await expect(run.ask(ticket, questions)).rejects.toThrow('at most 1 questions');
	expect(provider.calls).toHaveLength(0);
	expect(await run.ask(ticket, { damaged: questions.damaged })).toMatchObject({
		damaged: { kind: 'bool' }
	});
});

test('a reply with a missing key rejects with a JudgyError, after the retries', async () => {
	const missing = { answers: { damaged: reply.answers.damaged! } };
	const provider = fake([missing, missing, missing]);
	const failure = runner(provider, {}, noWait).ask(ticket, questions);

	await expect(failure).rejects.toThrow('fake returned no choice answer for "action".');
	await expect(failure).rejects.toBeInstanceOf(JudgyError);
	expect(provider.calls).toHaveLength(3);
});

test('a reply with the wrong kind rejects with a JudgyError', async () => {
	const wrong = {
		answers: { ...reply.answers, damaged: { kind: 'score' as const, value: 0, probabilities: [1] } }
	};
	const provider = fake([wrong, wrong, wrong]);

	await expect(runner(provider, {}, noWait).ask(ticket, questions)).rejects.toThrow(
		'fake returned no bool answer for "damaged".'
	);
});

test('a malformed reply rejects with a JudgyError', async () => {
	const empty = {} as never;

	await expect(
		runner(fake([empty, empty, empty]), {}, noWait).ask(ticket, questions)
	).rejects.toThrow(JudgyError);
});
