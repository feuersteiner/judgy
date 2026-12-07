import { context } from '../../questions/index.ts';
import type { Client } from '../../requests/types.ts';

const levels = ['different', 'related', 'same'] as const;

export const match = async (client: Client, a: string, b: string, as = 'about the same thing') => {
	const { verdict } = await context(client, `Text A: ${a}`)
		.text(`Text B: ${b}`)
		.score('verdict', `Are text A and text B ${as}?`, levels)
		.run();
	if ('refused' in verdict) return verdict;
	return { value: levels[verdict.value]!, probability: verdict.probability };
};
