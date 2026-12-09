import { QuestionKindEnum } from './types.ts';
import type { BoolQuestion, BoxQuestion, ChoiceQuestion, ScoreQuestion } from './types.ts';

/** A yes/no question. */
export const createBoolQuestion = (prompt: string): BoolQuestion => ({
	kind: QuestionKindEnum.Bool,
	prompt
});

/** A question answered by one of the options. */
export const createChoiceQuestion = (
	prompt: string,
	options: Readonly<Record<string, string>>
): ChoiceQuestion => ({ kind: QuestionKindEnum.Choice, prompt, options });

/** A question answered by one of the levels. */
export const createScoreQuestion = (
	prompt: string,
	levels: Readonly<Record<string, string>>
): ScoreQuestion => ({ kind: QuestionKindEnum.Score, prompt, levels });

/** A question answered by where something is in the image. */
export const createBoxQuestion = (prompt: string): BoxQuestion => ({
	kind: QuestionKindEnum.Box,
	prompt
});
