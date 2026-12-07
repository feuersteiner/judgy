import { expect, test } from 'bun:test';
import { JudgyError } from '../../index.ts';
import { runner } from '../../requests/index.ts';
import { fake, http, questions, reply, ticket } from '../fake.ts';
import type { Step } from '../types.ts';

/** Sends one request with a back-off that records its waits instead of sleeping. */
const send = (steps: readonly Step[]) => {
	const provider = fake(steps);
	const waits: number[] = [];
	const wait = async (ms: number) => void waits.push(ms);
	const result = runner(provider, {}, wait).ask(ticket, questions);
	return { provider, waits, result };
};

test('a failed request is retried, backing off between attempts', async () => {
	const { provider, waits, result } = send([new Error('offline'), http(503), reply]);

	expect(await result).toEqual({ ...reply.answers });
	expect(provider.calls).toHaveLength(3);
	expect(waits).toEqual([250, 500]);
});

test('three failures reject with a JudgyError that keeps the last error as cause', async () => {
	const last = new TypeError('offline');
	const { provider, waits, result } = send([http(500), http(502), last]);
	const error = await result.catch((error: unknown) => error);

	expect(error).toBeInstanceOf(JudgyError);
	expect(error).toMatchObject({ message: 'The fake request failed.', cause: last });
	expect(provider.calls).toHaveLength(3);
	expect(waits).toEqual([250, 500]);
});

test('a JudgyError from the provider rejects as is', async () => {
	const last = http(500);

	expect(await send([http(500), http(500), last]).result.catch((error) => error)).toBe(last);
});

test.each([400, 401, 403, 404, 422])('an HTTP %d is not retried', async (status) => {
	const error = http(status);
	const { provider, waits, result } = send([error, reply]);

	expect(await result.catch((error) => error)).toBe(error);
	expect(provider.calls).toHaveLength(1);
	expect(waits).toEqual([]);
});

test.each([408, 429, 500, 503])('an HTTP %d is retried', async (status) => {
	const { provider, result } = send([http(status), reply]);

	expect(await result).toEqual({ ...reply.answers });
	expect(provider.calls).toHaveLength(2);
});
