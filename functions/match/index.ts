import { score } from '../../questions/kinds.ts';
import { ask } from '../../requests/index.ts';
import type { Client } from '../../requests/types.ts';

const levels = ['different', 'related', 'same'] as const;

export const match = async (client: Client, a: string, b: string, as = 'about the same thing') => {
	const { verdict } = await ask(
		client,
		[
			{ type: 'text', text: `Text A: ${a}` },
			{ type: 'text', text: `Text B: ${b}` }
		],
		{ verdict: score(`Are text A and text B ${as}?`, levels) }
	);
	return { value: levels[verdict!.value as number]!, probability: verdict!.probability };
};
