import { JudgyError } from '../../errors.ts';
import { chance } from '../../questions/chance.ts';
import { bool } from '../../questions/kinds.ts';
import { context } from '../../questions/index.ts';
import type { Client } from '../../requests/types.ts';
import type { Items } from '../../types.ts';
import { map } from '../map/index.ts';

const rankItems = async (client: Client, items: Items, criterion: string) => {
	const answers = await map(client, items, bool(criterion));
	return Object.entries(items).sort(([a], [b]) => chance(answers[b]!) - chance(answers[a]!));
};

const rankOptions = async (client: Client, text: string, options: Record<string, string>) => {
	const names = Object.keys(options);
	if (!names.length) return [];
	const { option } = await context(client, text)
		.choice('option', 'Which option fits the text best?', options)
		.run();
	if ('refused' in option)
		throw new JudgyError(`${client.provider.name} refused: ${option.refused}.`);
	return names.toSorted((a, b) => option.probabilities[b]! - option.probabilities[a]!);
};

export const rank = (
	client: Client,
	first: Items | string,
	second: string | Record<string, string>
) =>
	typeof first === 'string'
		? rankOptions(client, first, second as Record<string, string>)
		: rankItems(client, first, second as string);
