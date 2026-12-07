import type { Part } from '../../questions/types.ts';
import type { Items } from '../../types.ts';

export const list = (items: Items) => {
	const ids = Object.fromEntries(
		Object.entries(items).map((pair, index) => [`${index + 1}`, pair])
	);
	const text = Object.entries(ids)
		.map(([id, [, item]]) => `${id}: ${item}`)
		.join('\n');
	return { ids, context: [{ type: 'text', text }] satisfies Part[] };
};
