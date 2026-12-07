import type { BoolQuestion, BoxQuestion, ChoiceQuestion, ScoreQuestion } from './types.ts';

/** A yes/no question. */
export const bool = (prompt: string): BoolQuestion => ({ kind: 'bool', prompt });

/** A question whose answer is one of the options. */
export const choice = <Option extends string>(
	prompt: string,
	options: Readonly<Record<Option, string>>
): ChoiceQuestion<Option> => ({ kind: 'choice', prompt, options });

/** A question whose answer is one of the levels, lowest first. */
export const score = (prompt: string, levels: readonly string[]): ScoreQuestion => ({
	kind: 'score',
	prompt,
	levels
});

/** A question about where something is in the image. */
export const box = (prompt: string): BoxQuestion => ({ kind: 'box', prompt });
