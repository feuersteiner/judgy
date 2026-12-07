import { expect, test } from 'bun:test';
import { runner } from '../../requests/index.ts';
import { fake } from '../fake.ts';

const { all } = runner(fake([]));
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

test('all resolves to the results in task order, whatever order they finish in', async () => {
	const resolvers: ((value: string) => void)[] = [];
	const tasks = ['a', 'b', 'c'].map(() => () => new Promise<string>((r) => resolvers.push(r)));
	const pending = all(tasks);
	await tick();
	resolvers[2]?.('c');
	resolvers[0]?.('a');
	resolvers[1]?.('b');

	expect(await pending).toEqual(['a', 'b', 'c']);
});

test('all runs at most 16 tasks at a time, and runs every task', async () => {
	let active = 0;
	let peak = 0;
	const tasks = Array.from({ length: 40 }, (_, index) => async () => {
		active++;
		peak = Math.max(peak, active);
		await tick();
		active--;
		return index;
	});

	expect(await all(tasks)).toEqual(tasks.map((_, index) => index));
	expect(peak).toBe(16);
});

test('all rejects with the first error and starts no new task after it', async () => {
	const started: number[] = [];
	const tasks = Array.from({ length: 40 }, (_, index) => async () => {
		started.push(index);
		await tick();
		if (index === 0) throw new Error('boom');
		return index;
	});

	await expect(all(tasks)).rejects.toThrow('boom');
	await tick();
	expect(started.length).toBeLessThan(40);
});

test('all of no tasks is an empty list', async () => {
	expect(await all([])).toEqual([]);
});
