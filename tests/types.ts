import type { Part, Provider, Question, Reply } from '../index.ts';

/** What the fake provider received on one call. */
export interface Call {
	readonly context: readonly Part[];
	readonly questions: Readonly<Record<string, Question>>;
}

/** One scripted call: a reply, an error to throw, or a function that computes the reply. */
export type Step =
	| Reply
	| Error
	| ((
			context: readonly Part[],
			questions: Readonly<Record<string, Question>>
	  ) => Reply | Promise<Reply>);

export interface FakeOptions {
	readonly name?: string;
	readonly maxQuestions?: number;
}

/** A provider that follows a script and records every call. */
export interface Fake extends Provider {
	readonly calls: readonly Call[];
}
