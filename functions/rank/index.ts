import { bool, choice } from '../../questions/kinds.ts';
import type { ChoiceAnswer } from '../../questions/types.ts';
import { ask } from '../../requests/index.ts';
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
	const { option } = await ask(client, [{ type: 'text', text }], {
		option: choice('Which option fits the text best?', options)
	});
	const { probabilities } = option as ChoiceAnswer;
	return options.toSorted((a, b) => probabilities[b]! - probabilities[a]!);
};

export const rank = (client: Client, first: Items | string, second: string | readonly string[]) =>
	typeof first === 'string'
		? rankOptions(client, first, second as readonly string[])
		: rankItems(client, first, second as string);
