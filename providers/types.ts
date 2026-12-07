import type { Part, Question, RawAnswer } from '../questions/types.ts';

/** What a provider returns for one request. */
export interface Reply {
	/** One raw answer per question, under the question's key. */
	readonly answers: Readonly<Record<string, RawAnswer>>;
	/** The tokens the request used, when the provider reports them. */
	readonly tokens?: number;
}

/**
 * A model behind one API. A provider is a plain object: it sends ONE request per `answer` call and
 * throws a `JudgyError` when it fails, with `status` when the failure is an HTTP response.
 * Retries, logging and reply checks are judgy's job, not the provider's.
 */
export interface Provider {
	/** A short name, used in errors and log entries. */
	readonly name: string;
	/** The most questions one request may carry. No limit when absent. */
	readonly maxQuestions?: number;
	/** Asks every question about the context in one request. */
	answer(context: readonly Part[], questions: Readonly<Record<string, Question>>): Promise<Reply>;
}
