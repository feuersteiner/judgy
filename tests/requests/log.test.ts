import { expect, mock, test } from 'bun:test';
import { JudgyError } from '../../index.ts';
import { runner } from '../../requests/index.ts';
import { fake, http, questions, reply, ticket } from '../fake.ts';
import type { LogEntry } from '../../index.ts';

const noWait = async () => {};

test('log receives the provider, question count, tokens and duration', async () => {
	const log = mock((entry: LogEntry) => void entry);
	await runner(fake([reply]), { log }).ask(ticket, questions);

	expect(log).toHaveBeenCalledTimes(1);
	const [entry] = log.mock.calls[0]!;
	expect(entry).toEqual({
		provider: 'fake',
		questions: 2,
		tokens: 12,
		duration: expect.any(Number)
	});
	expect(entry.duration).toBeGreaterThanOrEqual(0);
	expect(entry).not.toHaveProperty('error');
});

test('log is called once per attempt, with the error of each failed one', async () => {
	const log = mock((entry: LogEntry) => void entry);
	const failure = http(503);
	await runner(fake([new Error('offline'), failure, reply], { name: 'jev' }), { log }, noWait).ask(
		ticket,
		questions
	);
	const entries = log.mock.calls.map(([entry]) => entry);

	expect(entries).toHaveLength(3);
	expect(entries[0]?.error).toBeInstanceOf(JudgyError);
	expect(entries[0]?.error?.cause).toEqual(new Error('offline'));
	expect(entries[1]).toMatchObject({ provider: 'jev', questions: 2, error: failure });
	expect(entries[2]?.error).toBeUndefined();
});

test('a failed reply check is logged with the tokens the reply reported', async () => {
	const log = mock((entry: LogEntry) => void entry);
	const missing = { answers: {}, tokens: 5 };
	await runner(fake([missing, missing, missing]), { log }, noWait)
		.ask(ticket, questions)
		.catch(() => {});

	expect(log.mock.calls.map(([entry]) => entry.tokens)).toEqual([5, 5, 5]);
});

test('a throwing log does not break the request', async () => {
	const log = () => {
		throw new Error('log failed');
	};

	expect(await runner(fake([reply]), { log }).ask(ticket, questions)).toEqual({ ...reply.answers });
});

test('nothing is logged when ask throws before sending', async () => {
	const log = mock((entry: LogEntry) => void entry);
	await runner(fake([]), { log })
		.ask(ticket, {})
		.catch(() => {});

	expect(log).not.toHaveBeenCalled();
});
