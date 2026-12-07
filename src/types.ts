export type * from './utils/context.ts';
export type { JudgyErrorOptions } from './utils/error.ts';
export type * from './questions/types.ts';
export type * from './providers/types.ts';

export interface JudgyParams {
	readonly yes: number;
	readonly no: number;
	readonly log: (entry: unknown) => void;
}
