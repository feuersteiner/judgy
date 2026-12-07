import { context } from '../../questions/index.ts';
import { list } from '../../questions/list.ts';
import type { Client } from '../../requests/types.ts';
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
	goal: string,
	proof?: number
): Promise<Citation | undefined> => {
	const groups = coarse(pieces);
	const slices = groups.map((group) => source.slice(group[0]!.start, group.at(-1)!.end));
	const { options, text } = list(Object.fromEntries(slices.entries()));
	const { best, any } = await context(client, text)
		.choice('best', `Which passage would you quote to ${goal}`, options)
		.bool('any', `Does any passage ${goal}`)
		.run();
	if ('refused' in best || 'refused' in any) return undefined;
	const group = groups[Number(best.value) - 1];
	if (!group || any.probability < client.yes) return undefined;
	const probability = proof ?? any.probability;
	if (group.length > 1) return zoom(client, source, group, goal, probability);
	return { ...group[0]!, probability };
};
