import type { Client } from '../../requests/types.ts';
import { pieces } from './pieces.ts';
import type { Citation, CiteOptions, Piece } from './types.ts';
import { zoom } from './zoom.ts';

const limit = 100_000;

const split = (all: Piece[]) =>
	all.reduce<Piece[][]>((parts, piece) => {
		const part = parts.at(-1);
		if (part && piece.end - part[0]!.start <= limit) part.push(piece);
		else parts.push([piece]);
		return parts;
	}, []);

const best = (found: (Citation | undefined)[]) =>
	found
		.filter((citation) => citation !== undefined)
		.toSorted((a, b) => b.probability - a.probability)[0];

export const cite = async (
	client: Client,
	source: string,
	statement: string,
	{ against, by }: CiteOptions = {}
) => {
	const goal = `${against ? 'contradict' : 'prove'} this statement? ${statement}`;
	const parts = split(pieces(source, by));
	return best(await Promise.all(parts.map((part) => zoom(client, source, part, goal))));
};
