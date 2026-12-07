import { bool } from '../../questions/kinds.ts';
import { ask } from '../../requests/index.ts';
import type { Client } from '../../requests/types.ts';
import type { Items } from '../../types.ts';
import { list } from '../../questions/list.ts';

export const findAll = async (client: Client, items: Items, description: string) => {
	const { ids, context } = list(items);
	const fits = (id: string) => bool(`Does item ${id} fit this description? ${description}`);
	const questions = Object.fromEntries(Object.keys(ids).map((id) => [id, fits(id)]));
	const answers = await ask(client, context, questions);
	const chance = (id: string) => answers[id]!.probability;
	return Object.entries(ids)
		.filter(([id]) => chance(id) >= client.yes)
		.sort(([a], [b]) => chance(b) - chance(a))
		.map(([, pair]) => pair);
};
