import { JudgyError } from '../errors.ts';
import type { Reply } from '../providers/types.ts';
import type { Question, RawAnswer } from '../questions/types.ts';
import type { Setup } from './types.ts';

/** Throws before sending when there are no questions or more than the provider takes. */
export const checkQuestions = (
	{ provider, maxQuestions }: Setup,
	questions: Readonly<Record<string, Question>>
): void => {
	const count = Object.keys(questions).length;
	if (count === 0) throw new JudgyError('A request needs at least one question.');
	if (count > maxQuestions)
		throw new JudgyError(
			`${provider.name} takes at most ${maxQuestions} questions per request, got ${count}.`
		);
};

/**
 * Returns the asked keys of the reply, and only those. Throws when a key is missing or comes
 * back with another kind than the one asked.
 */
export const checkReply = (
	name: string,
	questions: Readonly<Record<string, Question>>,
	reply: Reply
): Record<string, RawAnswer> => {
	const answers: Record<string, RawAnswer> = {};
	for (const [key, { kind }] of Object.entries(questions)) {
		const received = reply?.answers;
		const answer = received && Object.hasOwn(received, key) ? received[key] : undefined;
		if (answer?.kind !== kind)
			throw new JudgyError(`${name} returned no ${kind} answer for "${key}".`, { cause: reply });
		answers[key] = answer;
	}
	return answers;
};
