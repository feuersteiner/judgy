import { map } from './map.ts';
import { createBoolQuestion } from '../questions/index.ts';
import type { Judgy } from '../index.ts';

export const filter = async (
	judgy: Judgy,
	items: Readonly<Record<string, string>>,
	predicate: string
) => {
	const answers = await map(judgy, items, createBoolQuestion(predicate));
	return Object.fromEntries(
		Object.entries(items).filter(([key]) => {
			const answer = answers[key];
			return answer !== undefined && 'probability' in answer && answer.probability >= judgy.yes;
		})
	);
};
