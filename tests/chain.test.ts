import { expect, mock, test } from 'bun:test';
import {
	createChoiceQuestion,
	InputContextTypeEnum,
	Judgy,
	JudgyError,
	QuestionKindEnum
} from '../index.ts';
import { FakeProvider, tickets } from './fake.ts';
import type { InputContext } from '../index.ts';
import type { Decide } from './fake.ts';

const options = { refund: 'Refund it.', reject: '' };
const refund = {
	kind: QuestionKindEnum.Choice,
	value: 'refund',
	probability: 0.9,
	probabilities: { refund: 0.9, reject: 0.1 }
} as const;
const choice = { kind: QuestionKindEnum.Choice, prompt: 'Action?', options } as const;
const bool = { kind: QuestionKindEnum.Bool, prompt: 'Damaged?' } as const;
const damaged = { kind: QuestionKindEnum.Bool, value: true, probability: 0.97 } as const;

const decide: Decide = (context, question) =>
	question.kind === QuestionKindEnum.Choice ? refund : damaged;

const fail = (message: string) => () => {
	throw new Error(message);
};

const failTwiceThen = (then: typeof decide) =>
	mock(then).mockImplementationOnce(fail('First.')).mockImplementationOnce(fail('Second.'));

const startChain = (provider: FakeProvider, log?: (entry: unknown) => void) =>
	new Judgy(provider, { log }).chain().text(tickets.t1);

test('run sends every context part in order and every question in one request, answered by key', async () => {
	const provider = new FakeProvider(decide);
	const base = startChain(provider).image('aW1hZ2U=').video('dmlkZW8=').pdf('cGRm');
	const chain = base.bool('damaged', 'Damaged?').choice('action', 'Action?', options);
	expect(provider.requests).toEqual([]);

	const answers = await chain.run();

	const context: InputContext[] = [
		{ type: InputContextTypeEnum.Text, value: 'The mug arrived cracked.' },
		{ type: InputContextTypeEnum.Image, value: 'aW1hZ2U=' },
		{ type: InputContextTypeEnum.Video, value: 'dmlkZW8=' },
		{ type: InputContextTypeEnum.Pdf, value: 'cGRm' }
	];
	const questions = { damaged: bool, action: choice };
	expect(provider.requests).toEqual([{ context, questions }]);
	expect(answers).toEqual({ damaged, action: refund });
});

test('each step returns a new chain, so two branches from one base do not share questions', async () => {
	const provider = new FakeProvider(decide);
	const base = startChain(provider);

	await base.bool('damaged', 'Damaged?').run();
	await base.bool('urgent', 'Urgent?').run();

	const sentKeys = provider.requests.map(({ questions }) => Object.keys(questions));
	expect(sentKeys).toEqual([['damaged'], ['urgent']]);
});

test('asking the same key twice keeps the last question', async () => {
	const provider = new FakeProvider(decide);
	const chain = startChain(provider).bool('verdict', 'Damaged?');

	const answers = await chain.choice('verdict', 'Action?', options).run();

	expect(provider.requests[0]?.questions).toEqual({ verdict: choice });
	expect(answers).toEqual({ verdict: refund });
});

test('ask takes a question made by createChoiceQuestion', async () => {
	const provider = new FakeProvider(decide);
	const question = createChoiceQuestion('Action?', options);

	const answers = await startChain(provider).ask('action', question).run();

	expect(provider.requests[0]?.questions).toEqual({ action: choice });
	expect(answers).toEqual({ action: refund });
});

test('an input type the provider does not allow is dropped and logged, the rest is sent', async () => {
	const provider = new FakeProvider(decide, { allowedInputs: [InputContextTypeEnum.Text] });
	const log = mock();

	await startChain(provider, log).video('dmlkZW8=').bool('damaged', 'Damaged?').run();

	const text = { type: InputContextTypeEnum.Text, value: 'The mug arrived cracked.' };
	expect(provider.requests[0]?.context).toEqual([text]);
	expect(log).toHaveBeenCalledWith(new JudgyError('fake does not take video input.'));
});

test('a question kind the provider does not allow is refused and logged, alone it sends nothing', async () => {
	const provider = new FakeProvider(decide, { allowedQuestions: [QuestionKindEnum.Bool] });
	const log = mock();
	const chain = startChain(provider, log).box('crack', 'Where is the crack?');

	const refusedAlone = await chain.run();
	const refusedBeside = await chain.bool('damaged', 'Damaged?').run();

	expect(refusedAlone).toEqual({ crack: { refused: 'fake does not answer box questions.' } });
	expect(refusedBeside).toEqual({ ...refusedAlone, damaged });
	expect(provider.requests).toHaveLength(1);
	expect(log).toHaveBeenCalledWith(new JudgyError('fake does not answer box questions.'));
});

test('a failing request is retried twice: two failures then a success make three calls', async () => {
	const provider = new FakeProvider(failTwiceThen(decide));

	const answers = await startChain(provider).bool('damaged', 'Damaged?').run();

	expect(answers).toEqual({ damaged });
	expect(provider.requests).toHaveLength(3);
});

test('three failures reject with a JudgyError whose cause is the last error', async () => {
	const provider = new FakeProvider(failTwiceThen(fail('Third.')));

	const run = startChain(provider).bool('damaged', 'Damaged?').run();
	const error = await run.catch((caught: unknown) => caught);

	expect(error).toBeInstanceOf(JudgyError);
	expect(error).toEqual(new JudgyError('The fake request failed.', { cause: new Error('Third.') }));
});

test('log gets one entry per successful request, and a log that throws does not break run', async () => {
	const provider = new FakeProvider(decide);
	const log = mock();

	await startChain(provider, log).bool('damaged', 'Damaged?').bool('urgent', 'Urgent?').run();
	const answers = await startChain(provider, fail('Log failed.')).bool('damaged', 'Damaged?').run();

	const entry = { provider: 'fake', questions: 2, tokens: 10, duration: expect.any(Number) };
	expect(log.mock.calls).toEqual([[entry]]);
	expect(answers).toEqual({ damaged });
});
