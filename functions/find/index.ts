import { bool, choice } from '../../questions/kinds.ts';
import { ask } from '../../requests/index.ts';
import type { Client } from '../../requests/types.ts';
import type { Items } from '../../types.ts';
import { list } from '../../questions/list.ts';

export const find = async (client: Client, items: Items, description: string) => {
	const { ids, context } = list(items);
	const { best, any } = await ask(client, context, {
		best: choice(`Which item fits this description best? ${description}`, Object.keys(ids)),
		any: bool(`Does any item fit this description? ${description}`)
	});
	return any!.probability >= client.yes ? ids[best!.value as string] : undefined;
};
