import { expect, mock, test } from 'bun:test';
import { Judgy } from '../../index.ts';
import type { Chain } from '../../index.ts';
import { respond, sent } from '../fetch.ts';

const ticket = (log?: () => void) =>
	Judgy.luna('key', 'gpt-6-luna', { log })
		.context('The mug arrived cracked.')
		.bool('damaged', 'Damaged?')
		.choice('action', 'Action?', { approve: 'Refund the order.', reject: '' })
		.score('urgency', 'Urgency?', ['low', 'high'])
		.run();

test('sends a Decisions request and reads its answers', async () => {
	const choices = [
		{ value: 'approve', probability: 0.93 },
		{ value: 'reject', probability: 0.07 }
	];
	const levels = [
		{ value: 0, label: 'low', probability: 0.2 },
		{ value: 1, label: 'high', probability: 0.8 }
	];
	const fetch = respond({
		answers: [
			{ type: 'predicate', name: 'q0', probability: 0.97 },
			{ type: 'choice', name: 'q1', choice: 'approve', probabilities: choices },
			{ type: 'score', name: 'q2', score: 0.8, probabilities: levels }
		],
		usage: { input_tokens: 120 }
	});
	const log = mock();
	expect(await ticket(log)).toEqual({
		damaged: { value: true, probability: 0.97 },
		action: { value: 'approve', probability: 0.93, probabilities: { approve: 0.93, reject: 0.07 } },
		urgency: { value: 1, probability: 0.8 }
	});
	expect(log).toHaveBeenCalledWith(expect.objectContaining({ tokens: 120 }));
	expect(sent(fetch)).toEqual({
		url: 'https://api.openai.com/v1/decisions',
		headers: { 'Content-Type': 'application/json', Authorization: 'Bearer key' },
		body: {
			model: 'gpt-6-luna',
			input: [
				{ role: 'user', content: [{ type: 'input_text', text: 'The mug arrived cracked.' }] }
			],
			questions: [
				{ type: 'predicate', name: 'q0', instructions: 'Damaged?' },
				{
					type: 'choice',
					name: 'q1',
					instructions: 'Action?',
					choices: [{ value: 'approve', description: 'Refund the order.' }, { value: 'reject' }]
				},
				{
					type: 'score',
					name: 'q2',
					instructions: 'Urgency?',
					levels: [{ label: 'low' }, { label: 'high' }]
				}
			]
		}
	});
});

test('rejects past 400 questions before sending', async () => {
	const fetch = respond({});
	let chain: Chain<object> = Judgy.luna('key', 'gpt-6-luna').context('The mug arrived cracked.');
	for (let index = 0; index <= 400; index++) chain = chain.bool(`q${index}`, 'Damaged?');
	await expect(chain.run()).rejects.toThrow('luna takes at most 400 questions, got 401.');
	expect(fetch).not.toHaveBeenCalled();
});
