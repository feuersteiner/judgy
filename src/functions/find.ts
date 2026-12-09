import { map } from './map.ts';
import { createBoolQuestion } from '../questions/index.ts';
import type { Judgy } from '../index.ts';

export const find = async (
	judgy: Judgy,
	items: Readonly<Record<string, string>>,
	description: string
) => {
	const answers = await map(judgy, items, createBoolQuestion(description));
	const probability = (key: string) => {
		const answer = answers[key];
		return answer !== undefined && 'probability' in answer ? answer.probability : -1;
	};
	const [best] = Object.entries(items).toSorted(
		([first], [second]) => probability(second) - probability(first)
	);
	return best !== undefined && probability(best[0]) >= judgy.yes ? best : undefined;
};
