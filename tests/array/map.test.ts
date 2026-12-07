import { expect, test } from 'bun:test';
import { bool, Judgy } from '../../index.ts';
import { blocked, fake, tickets } from '../fake.ts';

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

test('hands a refusal back as the answer', async () => {
	const answers = await new Judgy(fake()).map({ t4: blocked }, bool('Is the customer unhappy?'));
	expect(answers).toEqual({ t4: { refused: 'safety' } });
});
