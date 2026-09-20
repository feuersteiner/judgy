import { JudgyError } from '../errors.ts';
import type { AnyQuestion } from '../question/types.ts';
import type { Answer, Failed } from './types.ts';

export const failed = (error: JudgyError): Failed => Object.freeze({ ok: false, error });

export const toJudgyError = (error: unknown, message: string): JudgyError =>
	error instanceof JudgyError ? error : new JudgyError(message, { cause: error });

/** The same failure for every question, used when the whole request fails. */
export const failAll = (
	questions: readonly AnyQuestion[],
	error: JudgyError
): Record<string, Answer> =>
	Object.fromEntries(questions.map((question) => [question.id, failed(error)]));

/** Reads each answer on its own, so a declined or malformed answer fails only its question. */
export const settle = (
	questions: readonly AnyQuestion[],
	read: (question: AnyQuestion, index: number) => Answer
): Record<string, Answer> =>
	Object.fromEntries(
		questions.map((question, index) => {
			try {
				return [question.id, read(question, index)];
			} catch (error) {
				const message = `Could not read the answer to "${question.id}".`;
				return [question.id, failed(toJudgyError(error, message))];
			}
		})
	);
