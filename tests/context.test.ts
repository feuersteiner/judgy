import { expect, mock, test } from 'bun:test';
import { Judgy, JudgyError } from '../index.ts';
import type { LogEntry, Provider } from '../index.ts';

const response = {
	answers: {
		damaged: { value: true, probability: 0.97 },
		action: { value: 'approve', probability: 0.93, probabilities: { approve: 0.93, reject: 0.07 } }
	},
	tokens: 12
} as const;

const options = { approve: 'Refund the order.', reject: '' };

const fake = (...failures: Error[]) => {
	const answer = mock<Provider['answer']>(async () => response);
	for (const failure of failures) answer.mockRejectedValueOnce(failure);
	return { name: 'fake', answer };
};

const judge = (provider: Provider, log?: (entry: LogEntry) => void) =>
	new Judgy(provider, { log })
		.context('The mug arrived cracked.')
		.bool('damaged', 'Damaged?')
		.run();

test('sends the context and every question in one request on run', async () => {
	const provider = fake();
	const ticket = new Judgy(provider)
		.context('The mug arrived cracked.')
		.text('It was a gift.')
		.image('aGk=')
		.bool('damaged', 'Does the customer report a damaged item?')
		.choice('action', 'What should we do?', options)
		.score('urgency', 'How urgent is it?', ['low', 'high'])
		.box('mug', 'Where is the mug?');
	expect(provider.answer).not.toHaveBeenCalled();
	const { damaged, action } = await ticket.run();
	expect({ damaged, action }).toEqual(response.answers);
	expect(provider.answer).toHaveBeenCalledTimes(1);
	expect(provider.answer).toHaveBeenCalledWith(
		[
			{ type: 'text', text: 'The mug arrived cracked.' },
			{ type: 'text', text: 'It was a gift.' },
			{ type: 'image', base64: 'aGk=' }
		],
		{
			damaged: { kind: 'bool', prompt: 'Does the customer report a damaged item?' },
			action: { kind: 'choice', prompt: 'What should we do?', options },
			urgency: { kind: 'score', prompt: 'How urgent is it?', levels: ['low', 'high'] },
			mug: { kind: 'box', prompt: 'Where is the mug?' }
		}
	);
});

test('retries twice and logs the one response, even if log throws', async () => {
	const provider = fake(new JudgyError('busy', { status: 429 }), new Error('offline'));
	const log = mock<(entry: LogEntry) => void>(() => {
		throw new Error('log');
	});
	expect(await judge(provider, log)).toEqual(response.answers);
	expect(provider.answer).toHaveBeenCalledTimes(3);
	expect(log.mock.calls).toEqual([
		[{ provider: 'fake', questions: 1, tokens: 12, duration: expect.any(Number) }]
	]);
});

test('rejects with a JudgyError after three failures', async () => {
	const provider = fake(new Error('a'), new Error('b'), new Error('c'));
	await expect(judge(provider)).rejects.toBeInstanceOf(JudgyError);
	expect(provider.answer).toHaveBeenCalledTimes(3);
});

test('does not retry an HTTP 400', async () => {
	const provider = fake(new JudgyError('bad request', { status: 400 }));
	await expect(judge(provider)).rejects.toThrow('bad request');
	expect(provider.answer).toHaveBeenCalledTimes(1);
});
