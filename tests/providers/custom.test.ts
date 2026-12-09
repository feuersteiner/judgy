import { afterEach, expect, test } from 'bun:test';
import { Judgy, QuestionKindEnum } from '../../index.ts';
import { tickets } from '../fake.ts';
import { restoreFetch, stubFetch } from '../fetch.ts';
import type { JudgyChain } from '../../index.ts';

afterEach(restoreFetch);

const ask = (chain: JudgyChain) =>
	chain
		.text(tickets.t1)
		.bool('damaged', 'Is the item damaged?')
		.choice('action', 'What should we do?', { refund: 'Refund it.', reject: '' })
		.run();

const answers = {
	damaged: { kind: QuestionKindEnum.Bool, value: true, probability: 0.97 },
	action: {
		kind: QuestionKindEnum.Choice,
		value: 'refund',
		probability: 0.93,
		probabilities: { refund: 0.93, reject: 0.07 }
	}
} as const;

test('customSystemOne posts a SystemOne request to your endpoint with your key and headers', async () => {
	const reply = {
		answers: {
			q0: { type: 'noul', noul: 0.97 },
			q1: { type: 'choice', probabilities: { refund: 0.93, reject: 0.07 } }
		}
	};
	const calls = stubFetch('http://localhost:8000/v1/systemone', reply);
	const config = { url: 'http://localhost:8000/v1/systemone', model: 'mine', key: 'my-key' };
	const judgy = Judgy.customSystemOne({ ...config, headers: { 'X-Team': 'support' } });

	const received = await ask(judgy.chain());

	expect(calls).toEqual([
		{
			url: 'http://localhost:8000/v1/systemone',
			headers: {
				'Content-Type': 'application/json',
				Authorization: 'Bearer my-key',
				'X-Team': 'support'
			},
			body: {
				model: 'mine',
				state: 'The mug arrived cracked.',
				questions: {
					q0: { type: 'noul', instructions: 'Is the item damaged?' },
					q1: {
						type: 'choice',
						instructions: 'What should we do?',
						criteria: { refund: 'Refund it.', reject: null }
					}
				}
			}
		}
	]);
	expect(received).toEqual(answers);
});

test('customLuna posts a decisions request to your endpoint with your key and headers', async () => {
	const reply = {
		answers: [
			{ type: 'predicate', name: 'q0', probability: 0.97 },
			{
				type: 'choice',
				name: 'q1',
				probabilities: [
					{ value: 'refund', probability: 0.93 },
					{ value: 'reject', probability: 0.07 }
				]
			}
		]
	};
	const calls = stubFetch('http://localhost:8000/v1/decisions', reply);
	const config = { url: 'http://localhost:8000/v1/decisions', model: 'mine', key: 'my-key' };
	const judgy = Judgy.customLuna({ ...config, headers: { 'X-Team': 'support' } });

	const received = await ask(judgy.chain());

	expect(calls).toEqual([
		{
			url: 'http://localhost:8000/v1/decisions',
			headers: {
				'Content-Type': 'application/json',
				Authorization: 'Bearer my-key',
				'X-Team': 'support'
			},
			body: {
				model: 'mine',
				input: [
					{ role: 'user', content: [{ type: 'input_text', text: 'The mug arrived cracked.' }] }
				],
				questions: [
					{ type: 'predicate', name: 'q0', instructions: 'Is the item damaged?' },
					{
						type: 'choice',
						name: 'q1',
						instructions: 'What should we do?',
						choices: [{ value: 'refund', description: 'Refund it.' }, { value: 'reject' }]
					}
				]
			}
		}
	]);
	expect(received).toEqual(answers);
});
