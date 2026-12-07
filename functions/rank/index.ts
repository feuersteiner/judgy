import { bool } from '../../questions/kinds.ts';
import { context } from '../../questions/index.ts';
import type { Client } from '../../requests/types.ts';
import type { Items } from '../../types.ts';
import { map } from '../map/index.ts';

const rankItems = async (client: Client, items: Items, criterion: string) => {
	const answers = await map(client, items, bool(criterion));
	return Object.entries(items).sort(
		([a], [b]) => answers[b]!.probability - answers[a]!.probability
	);
};

const rankOptions = async (client: Client, text: string, options: readonly string[]) => {
	if (!options.length) return [];
	const { option } = await context(client, text)
		.choice('option', 'Which option fits the text best?', options)
		.run();
	return options.toSorted((a, b) => option.probabilities[b]! - option.probabilities[a]!);
};

export const rank = (client: Client, first: Items | string, second: string | readonly string[]) =>
	typeof first === 'string'
		? rankOptions(client, first, second as readonly string[])
		: rankItems(client, first, second as string);
