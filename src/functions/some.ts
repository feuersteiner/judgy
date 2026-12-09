import { filter } from './filter.ts';
import type { Judgy } from '../index.ts';

export const some = async (
	judgy: Judgy,
	items: Readonly<Record<string, string>>,
	predicate: string
) => Object.keys(await filter(judgy, items, predicate)).length > 0;
