import type { Piece } from './types.ts';

const chunk = 300;

const patterns = {
	line: /\S(?:.*\S)?/g,
	chunk: new RegExp(`\\S(?:.{0,${chunk - 2}}?[.!?](?=\\s|$)|.{0,${chunk - 2}}\\S)?`, 'gsu')
};

const fit = (source: string): keyof typeof patterns =>
	source.length / source.split('\n').length > chunk ? 'chunk' : 'line';

export const pieces = (source: string, by = fit(source)) => {
	const found: Piece[] = [];
	let line = 1;
	let from = 0;
	for (const { 0: text, index: start } of source.matchAll(patterns[by])) {
		line += source.slice(from, start).split('\n').length - 1;
		from = start;
		found.push({ text, start, end: start + text.length, line });
	}
	return found;
};
