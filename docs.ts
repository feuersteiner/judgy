import cite from './functions/cite/doc.ts';
import every from './functions/every/doc.ts';
import filter from './functions/filter/doc.ts';
import findAll from './functions/find-all/doc.ts';
import find from './functions/find/doc.ts';
import map from './functions/map/doc.ts';
import match from './functions/match/doc.ts';
import rank from './functions/rank/doc.ts';
import some from './functions/some/doc.ts';
import tag from './functions/tag/doc.ts';
import type { Doc } from './types.ts';

export const docs: readonly Doc[] = [
	map,
	filter,
	some,
	every,
	find,
	findAll,
	...rank,
	tag,
	match,
	cite
];
