import every from './functions/every/doc.ts';
import filter from './functions/filter/doc.ts';
import map from './functions/map/doc.ts';
import some from './functions/some/doc.ts';
import type { Doc } from './types.ts';

export const docs: readonly Doc[] = [map, filter, some, every];
