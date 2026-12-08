export type * from './utils/context.ts';
export type { JudgyErrorOptions } from './utils/error.ts';
export type * from './questions/types.ts';
export type * from './providers/index.ts';

export interface JudgyParams {
	readonly yes: number;
	readonly no: number;
	readonly log: (entry: unknown) => void;
}

export const DEFAULT_PARAMS: JudgyParams = { yes: 0.7, no: 0.3, log: () => {} };
export const DEFAULT_RETRIES = 2;
