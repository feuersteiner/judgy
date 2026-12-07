import { bool } from '../../questions/kinds.ts';
import type { Client } from '../../requests/types.ts';
import type { Items } from '../../types.ts';
import { map } from '../map/index.ts';

export const every = async (client: Client, items: Items, predicate: string) =>
	Object.values(await map(client, items, bool(predicate))).every(
		({ probability }) => probability >= client.yes
	);
