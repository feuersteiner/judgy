import { bool } from '../../questions/kinds.ts';
import { list } from '../../questions/list.ts';
import { ask } from '../../requests/index.ts';
import type { Client } from '../../requests/types.ts';
import type { Items } from '../../types.ts';

export const findAll = async (client: Client, items: Items, description: string) => {
	const { ids, text } = list(items);
	if (!text) return [];
	const fits = (id: string) => bool(`Does item ${id} fit this description? ${description}`);
	const questions = Object.fromEntries(Object.keys(ids).map((id) => [id, fits(id)]));
	const answers = await ask(client, [{ type: 'text', text }], questions);
	const chance = (id: string) => answers[id]!.probability;
	return Object.entries(ids)
		.filter(([id]) => chance(id) >= client.yes)
		.sort(([a], [b]) => chance(b) - chance(a))
		.map(([, pair]) => pair);
};
