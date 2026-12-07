import { JudgyError } from '../errors.ts';
import { checkQuestions, checkReply } from './check.ts';
import type { Reply } from '../providers/types.ts';
import type { Part, Question, RawAnswer } from '../questions/types.ts';
import type { LogEntry, Setup } from './types.ts';

/** One request plus two retries. */
const attempts = 3;
/** Milliseconds before the second attempt, doubled before the third. */
const backoff = 250;

/** An HTTP 4xx is the caller's mistake and fails the same way again, except 408 and 429. */
const retryable = ({ status }: JudgyError) =>
	status === undefined || status < 400 || status >= 500 || status === 408 || status === 429;

const toJudgyError = (error: unknown, name: string) =>
	error instanceof JudgyError
		? error
		: new JudgyError(`The ${name} request failed.`, { cause: error });

const report = (log: Setup['log'], entry: LogEntry) => {
	if (!log) return;
	try {
		log(entry);
	} catch {
		// A failing log must not break the request.
	}
};

/** Sends one attempt and logs it. Always rejects with a `JudgyError`. */
const attempt = async (
	{ provider, log }: Setup,
	context: readonly Part[],
	questions: Readonly<Record<string, Question>>
): Promise<Record<string, RawAnswer>> => {
	const entry = { provider: provider.name, questions: Object.keys(questions).length };
	const start = performance.now();
	let reply: Reply | undefined;
	try {
		reply = await provider.answer(context, questions);
		const answers = checkReply(provider.name, questions, reply);
		report(log, { ...entry, tokens: reply.tokens, duration: performance.now() - start });
		return answers;
	} catch (cause) {
		const error = toJudgyError(cause, provider.name);
		report(log, { ...entry, tokens: reply?.tokens, duration: performance.now() - start, error });
		throw error;
	}
};

/** One request: checks the questions, then tries up to three times, backing off in between. */
export const ask = async (
	setup: Setup,
	context: readonly Part[],
	questions: Readonly<Record<string, Question>>
): Promise<Record<string, RawAnswer>> => {
	checkQuestions(setup, questions);
	for (let count = 1; ; count++)
		try {
			return await attempt(setup, context, questions);
		} catch (error) {
			if (count >= attempts || !retryable(error as JudgyError)) throw error;
			await setup.wait(backoff * 2 ** (count - 1));
		}
};
