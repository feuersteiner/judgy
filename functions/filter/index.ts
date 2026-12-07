import { bool } from '../../questions/kinds.ts';
import type { Client } from '../../requests/types.ts';
import type { Items } from '../../types.ts';
import { map } from '../map/index.ts';

export const filter = async (client: Client, items: Items, predicate: string) => {
	const answers = await map(client, items, bool(predicate));
	return Object.fromEntries(
		Object.entries(items).filter(([key]) => answers[key]!.probability >= client.yes)
	);
};
