/** The options of a `JudgyError`. */
export interface JudgyErrorOptions {
	/** HTTP status of the provider response, when the failure came from one. */
	readonly status?: number;
	readonly cause?: unknown;
}

/** One example in a function's doc: a call and what it returns. */
export interface Example {
	readonly code: string;
	readonly result: string;
}

/**
 * A function's documentation, as data. Each `functions/<name>/doc.ts` exports one, `docs.ts`
 * lists them, and every generated doc (README, `llms.txt`) reads that list.
 */
export interface Doc {
	readonly name: string;
	/** `array` for functions over a dict of items, `text` for functions over one text. */
	readonly group: 'array' | 'text';
	/** The call as written in the docs, such as `filter(items, predicate)`. */
	readonly signature: string;
	readonly summary: string;
	readonly returns: string;
	readonly notes?: readonly string[];
	/** At least one, so a doc without an example fails `bun run check`. */
	readonly examples: readonly [Example, ...Example[]];
}

export type * from './providers/types.ts';
export type * from './questions/types.ts';
export type { LogEntry, Options, Runner, Verdict } from './requests/types.ts';
