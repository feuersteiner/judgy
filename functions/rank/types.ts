import type { Items } from '../../types.ts';

export interface Rank {
	(items: Items, criterion: string): Promise<[string, string][]>;
	(text: string, options: readonly string[]): Promise<string[]>;
}
