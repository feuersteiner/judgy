import { JudgyError } from '../errors.ts';
import { all } from './all.ts';
import { ask } from './ask.ts';
import type { Provider } from '../providers/types.ts';
import type { Options, Runner, Wait } from './types.ts';

const sleep: Wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const isProbability = (value: unknown) =>
	typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1;

/**
 * Builds the runner every function receives, from one provider and the client's options.
 * Throws a `JudgyError` when the thresholds are not within 0..1 or `no` is not below `yes`.
 * `wait` is internal: tests replace the back-off between attempts so they never sleep.
 */
export const runner = (provider: Provider, options: Options = {}, wait: Wait = sleep): Runner => {
	const { yes = 0.7, no = 0.3, log } = options;
	if (!isProbability(yes) || !isProbability(no))
		throw new JudgyError(`The yes and no thresholds must be within 0..1, got ${yes} and ${no}.`);
	if (no >= yes)
		throw new JudgyError(`The no threshold must be below the yes threshold, got ${no} and ${yes}.`);
	const maxQuestions = provider.maxQuestions ?? Infinity;
	const setup = { provider, maxQuestions, log, wait };
	return {
		yes,
		no,
		maxQuestions,
		ask: (context, questions) => ask(setup, context, questions),
		all,
		verdict: (probability) => {
			if (probability >= yes) return 'yes';
			return probability <= no ? 'no' : 'unsure';
		}
	};
};
