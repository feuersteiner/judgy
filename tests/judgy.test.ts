import { expect, test } from 'bun:test';
import { Judgy, JudgyError } from '../index.ts';
import { fake, questions, reply, ticket } from './fake.ts';

test('new Judgy builds a runner from the provider and the options', async () => {
	const provider = fake([reply], { maxQuestions: 4 });
	const judgy = new Judgy(provider, { yes: 0.8, no: 0.2 });
	const runner = judgy['runner'];

	expect(judgy).toBeInstanceOf(Judgy);
	expect(runner).toMatchObject({ yes: 0.8, no: 0.2, maxQuestions: 4 });
	expect(await runner.ask(ticket, questions)).toEqual({ ...reply.answers });
	expect(provider.calls).toHaveLength(1);
});

test('new Judgy uses the default thresholds without options', () => {
	expect(new Judgy(fake([]))['runner']).toMatchObject({ yes: 0.7, no: 0.3 });
});

test('new Judgy throws a JudgyError on invalid thresholds', () => {
	expect(() => new Judgy(fake([]), { yes: 0.3, no: 0.7 })).toThrow(JudgyError);
});

test('new Judgy sends nothing', () => {
	const provider = fake([]);
	new Judgy(provider);

	expect(provider.calls).toHaveLength(0);
});

test('JudgyError keeps its status and cause', () => {
	const cause = new Error('offline');
	const error = new JudgyError('failed', { status: 503, cause });

	expect(error).toMatchObject({ name: 'JudgyError', message: 'failed', status: 503, cause });
	expect(error).toBeInstanceOf(Error);
});
