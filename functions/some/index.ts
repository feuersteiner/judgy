import type { Client } from '../../requests/types.ts';
import type { Items } from '../../types.ts';
import { filter } from '../filter/index.ts';

export const some = async (client: Client, items: Items, predicate: string) =>
	Object.keys(await filter(client, items, predicate)).length > 0;
