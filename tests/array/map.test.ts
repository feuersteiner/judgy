import { expect, test } from 'bun:test';
import { bool, choice, Judgy } from '../../index.ts';
import { fake, tickets } from '../fake.ts';

test('answers the question about each item, one request per item', async () => {
	const provider = fake();
	expect(await new Judgy(provider).map(tickets, bool('Is the customer unhappy?'))).toEqual({
		t1: { value: true, probability: 0.98 },
		t2: { value: false, probability: 0.02 },
		t3: { value: true, probability: 0.95 }
	});
	expect(provider.answer.mock.calls.map(([context]) => context)).toEqual(
		Object.values(tickets).map((text) => [{ type: 'text', text }])
	);
});

test('answers a choice', async () => {
	const probabilities = { damage: 0.95, outage: 0.04, praise: 0.01 };
	const damage = { value: 'damage', probability: 0.95, probabilities } as const;
	const provider = fake({ [tickets.t1]: damage });
	const topics = choice('What is it about?', ['damage', 'outage', 'praise']);
	const { t1 } = await new Judgy(provider).map({ t1: tickets.t1 }, topics);
	expect(t1).toEqual(damage);
});
