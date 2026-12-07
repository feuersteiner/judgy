import type { Answer, Refusal } from './types.ts';

export const chance = (answer: Answer<unknown> | Refusal) =>
	'refused' in answer ? -1 : answer.probability;
