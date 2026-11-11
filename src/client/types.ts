import type { AnswerOf, AnswersOf } from '../answer/types.ts';
import type { Context } from '../context/types.ts';
import type { AnyQuestion } from '../question/types.ts';

/**
 * The call signature of `fetch`. Narrower than `typeof fetch` on purpose: some runtimes add
 * static members to the global (Bun adds `fetch.preconnect`), which a hand-written fake lacks.
 */
export type Fetch = (input: string | URL | Request, init?: RequestInit) => Promise<Response>;

export interface JudgyOptions {
	/** Your own `fetch`, for tests, proxies or logging. Defaults to the global `fetch`. */
	readonly fetch?: Fetch;
}

/** A ready client, bound to one provider and model. */
export interface Judgy {
	run<Q extends AnyQuestion>(context: Context, question: Q): Promise<AnswerOf<Q>>;
	run<const Qs extends readonly AnyQuestion[]>(
		context: Context,
		questions: Qs
	): Promise<AnswersOf<Qs>>;
}

/** Returned by `createJudgy()`. Each method picks a provider and returns a client. */
export interface JudgyFactory {
	jev(key: string, model: string): Judgy;
	luna(key: string, model: string): Judgy;
	google(key: string, model: string): Judgy;
	clef(key: string, model: string, accountId: string): Judgy;
}
