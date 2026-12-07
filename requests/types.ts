import type { JudgyError } from '../errors.ts';
import type { Provider } from '../providers/types.ts';
import type { Part, Question, RawAnswer } from '../questions/types.ts';

/** The options of `new Judgy(provider, options)`. */
export interface Options {
	/** A probability at or above it is `yes`. 0.7 by default. */
	readonly yes?: number;
	/** A probability at or below it is `no`. 0.3 by default. */
	readonly no?: number;
	/** Called once per attempt of each request. A `log` that throws does not break the request. */
	readonly log?: (entry: LogEntry) => void;
}

/** What `log` receives for one attempt of a request. */
export interface LogEntry {
	/** The provider's `name`. */
	readonly provider: string;
	/** How many questions the request carried. */
	readonly questions: number;
	/** The tokens the attempt used, when the provider reports them. */
	readonly tokens?: number;
	/** How long the attempt took, in milliseconds. */
	readonly duration: number;
	/** Why the attempt failed. Absent when it succeeded. */
	readonly error?: JudgyError;
}

/** Where a probability falls against the two thresholds. */
export type Verdict = 'yes' | 'no' | 'unsure';

/** What every function in `functions/` receives as its first argument. */
export interface Runner {
	/** The yes threshold, 0.7 by default. */
	readonly yes: number;
	/** The no threshold, 0.3 by default. */
	readonly no: number;
	/** The most questions one `ask` may carry: the provider's, `Infinity` when it has none. */
	readonly maxQuestions: number;
	/**
	 * One request, retried up to two times. Returns the raw answers under the same keys as the
	 * questions, each of the kind that was asked, or rejects with a `JudgyError`.
	 */
	ask(
		context: readonly Part[],
		questions: Readonly<Record<string, Question>>
	): Promise<Record<string, RawAnswer>>;
	/** Runs tasks in parallel, at most 16 at a time, results in task order. */
	all<T>(tasks: readonly (() => Promise<T>)[]): Promise<T[]>;
	/** `yes` at or above the yes threshold, `no` at or below the no threshold, else `unsure`. */
	verdict(probability: number): Verdict;
}

/** Waits `ms` milliseconds. Internal: tests pass one that never sleeps. */
export type Wait = (ms: number) => Promise<void>;

/** What `ask` needs besides the context and the questions. Internal. */
export interface Setup {
	readonly provider: Provider;
	readonly maxQuestions: number;
	readonly log?: (entry: LogEntry) => void;
	readonly wait: Wait;
}
