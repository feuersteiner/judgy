import { JudgyError } from '../index.ts';
import type { Part, Question, RawAnswer, Reply } from '../index.ts';
import type { Call, Fake, FakeOptions, Step } from './types.ts';

/**
 * A provider that plays one step per call, in turn, and records each call's context and
 * questions in `calls`. A call past the end of the script throws.
 */
export const fake = (steps: readonly Step[], options: FakeOptions = {}): Fake => {
	const calls: Call[] = [];
	return {
		name: options.name ?? 'fake',
		maxQuestions: options.maxQuestions,
		calls,
		answer: async (context, questions) => {
			const step = steps[calls.length];
			calls.push({ context, questions });
			if (step === undefined) throw new Error(`The fake has no step for call ${calls.length}.`);
			if (step instanceof Error) throw step;
			return typeof step === 'function' ? step(context, questions) : step;
		}
	};
};

/** The error a provider throws for an HTTP failure. */
export const http = (status: number) =>
	new JudgyError(`fake responded with HTTP ${status}.`, { status });

/** A plausible raw answer of the kind asked, the first option or level winning. */
const rawFor = (question: Question): RawAnswer => {
	if (question.kind === 'bool') return { kind: 'bool', probability: 0.9 };
	if (question.kind === 'box')
		return { kind: 'box', box: { top: 0, bottom: 1, left: 0, right: 1 }, probability: 0.9 };
	if (question.kind === 'score')
		return { kind: 'score', value: 0, probabilities: question.levels.map((_, i) => (i ? 0 : 1)) };
	const probabilities = Object.fromEntries(question.options.map((o, i) => [o, i ? 0 : 1]));
	return { kind: 'choice', probabilities };
};

/** A step that answers every question it is asked with `rawFor`. */
export const answerAll: Step = (_, questions) => ({
	answers: Object.fromEntries(Object.entries(questions).map(([key, q]) => [key, rawFor(q)]))
});

export const ticket: readonly Part[] = [{ type: 'text', text: 'The mug arrived cracked.' }];

export const questions = {
	damaged: { kind: 'bool', prompt: 'Does the customer report a damaged item?' },
	action: { kind: 'choice', prompt: 'What should we do?', options: ['approve', 'reject'] }
} satisfies Record<string, Question>;

/** A reply to `questions`. */
export const reply: Reply = {
	answers: {
		damaged: { kind: 'bool', probability: 0.97 },
		action: { kind: 'choice', probabilities: { approve: 0.93, reject: 0.07 } }
	},
	tokens: 12
};
