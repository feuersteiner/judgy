export type * from './questions/types.ts';
export type { Provider, ProviderResponse } from './providers/types.ts';
export type { CustomConfig } from './providers/custom/types.ts';
export type { LogEntry, Options } from './requests/types.ts';

export interface JudgyErrorOptions {
	readonly status?: number;
	readonly cause?: unknown;
}

export interface Example {
	readonly code: string;
	readonly result: string;
}

export interface Doc {
	readonly name: string;
	readonly signature: string;
	readonly summary: string;
	readonly returns: string;
	readonly examples: readonly [Example, ...Example[]];
}

export type Items = Record<string, string>;

export type { AnswerOf } from './functions/map/types.ts';
export type { Citation, CiteOptions } from './functions/cite/types.ts';
