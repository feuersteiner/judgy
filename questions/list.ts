import type { Items } from '../types.ts';

export const list = (items: Items) => {
	const ids = Object.fromEntries(
		Object.entries(items).map((pair, index) => [`${index + 1}`, pair])
	);
	const options = Object.fromEntries(Object.keys(ids).map((id) => [id, '']));
	const text = Object.entries(ids)
		.map(([id, [, item]]) => `${id}: ${item}`)
		.join('\n');
	return { ids, options, text };
};
