import { map } from './map.ts';
import { createBoolQuestion } from '../questions/index.ts';
import type { Judgy } from '../index.ts';

export const rank = async (
	judgy: Judgy,
	items: Readonly<Record<string, string>>,
	criterion: string
) => {
	const answers = await map(judgy, items, createBoolQuestion(criterion));
	const probability = (key: string) => {
		const answer = answers[key];
		return answer !== undefined && 'probability' in answer ? answer.probability : -1;
	};
	return Object.entries(items).toSorted(
		([first], [second]) => probability(second) - probability(first)
	);
};
