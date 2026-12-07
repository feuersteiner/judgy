import { runner } from './requests/index.ts';
import type { Provider } from './providers/types.ts';
import type { Options, Runner } from './requests/types.ts';

/**
 * The judgy client, bound to one provider.
 *
 * Kept thin: each static factory is one line that builds a provider and calls the constructor,
 * and each method is one line that calls `functions/<name>/` with the runner.
 */
export class Judgy {
	/** Sends the requests. Every function receives it as its first argument. */
	private readonly runner: Runner;

	/** Throws a `JudgyError` when the thresholds are not within 0..1 or `no` is not below `yes`. */
	constructor(provider: Provider, options?: Options) {
		this.runner = runner(provider, options);
	}
}

export { JudgyError } from './errors.ts';
export type * from './types.ts';
