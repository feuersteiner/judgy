import { bool, choice } from '../../questions/kinds.ts';
import { ask } from '../../requests/index.ts';
import type { Client } from '../../requests/types.ts';
import { list } from '../../questions/list.ts';
import type { Citation, Piece } from './types.ts';

const options = 200;

const coarse = (pieces: readonly Piece[]) => {
	const size = Math.ceil(pieces.length / options);
	return Array.from({ length: Math.ceil(pieces.length / size) }, (_, at) =>
		pieces.slice(at * size, (at + 1) * size)
	);
};

export const zoom = async (
	client: Client,
	source: string,
	pieces: readonly Piece[],
	goal: string
): Promise<Citation | undefined> => {
	const groups = coarse(pieces);
	const slices = groups.map((group) => source.slice(group[0]!.start, group.at(-1)!.end));
	const { ids, text } = list(Object.fromEntries(slices.entries()));
	const { best, any } = await ask(client, [{ type: 'text', text }], {
		best: choice(`Which passage would you quote to ${goal}`, Object.keys(ids)),
		any: bool(`Does any passage ${goal}`)
	});
	if (any!.probability < client.yes) return undefined;
	const group = groups[Number(ids[best!.value as string]![0])]!;
	if (group.length > 1) return zoom(client, source, group, goal);
	return { ...group[0]!, probability: best!.probability };
};
