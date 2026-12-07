import type { Items, Pair } from '../../types.ts';

export interface Rank {
	(items: Items, criterion: string): Promise<Pair[]>;
	(text: string, options: readonly string[]): Promise<string[]>;
}
