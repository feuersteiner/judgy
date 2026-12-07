import { chance } from '../../questions/chance.ts';
import { context } from '../../questions/index.ts';
import { list } from '../../questions/list.ts';
import type { Client } from '../../requests/types.ts';
import type { Items } from '../../types.ts';

export const find = async (client: Client, items: Items, description: string) => {
	const { ids, options, text } = list(items);
	if (!text) return undefined;
	const { best, any } = await context(client, text)
		.choice('best', `Which item fits this description best? ${description}`, options)
		.bool('any', `Does any item fit this description? ${description}`)
		.run();
	if ('refused' in best || chance(any) < client.yes) return undefined;
	return ids[best.value];
};
