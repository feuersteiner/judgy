import { context } from '../../questions/index.ts';
import { list } from '../../questions/list.ts';
import type { Client } from '../../requests/types.ts';
import type { Items } from '../../types.ts';

export const find = async (client: Client, items: Items, description: string) => {
	const { ids, text } = list(items);
	if (!text) return undefined;
	const { best, any } = await context(client, text)
		.choice('best', `Which item fits this description best? ${description}`, Object.keys(ids))
		.bool('any', `Does any item fit this description? ${description}`)
		.run();
	return any.probability >= client.yes ? ids[best.value] : undefined;
};
