import { JudgyError } from '../errors.ts';
import type { InputContext, Question } from '../questions/types.ts';
import type { Client } from './types.ts';

const attempts = 3;

const send = async (
	client: Client,
	context: readonly InputContext[],
	questions: Readonly<Record<string, Question>>
) => {
	const start = performance.now();
	const { answers, tokens } = await client.provider.answer(context, questions);
	Promise.resolve({
		provider: client.provider.name,
		questions: Object.keys(questions).length,
		tokens,
		duration: performance.now() - start
	})
		.then(client.log)
		.catch(() => undefined);
	return answers;
};

const transient = (error: unknown) =>
	!(error instanceof JudgyError) || error.status === 429 || (error.status ?? 0) >= 500;

export const ask = async (
	client: Client,
	context: readonly InputContext[],
	questions: Readonly<Record<string, Question>>
) => {
	for (let attempt = 1; ; attempt++)
		try {
			return await send(client, context, questions);
		} catch (error) {
			if (attempt === attempts || !transient(error))
				throw error instanceof JudgyError
					? error
					: new JudgyError(`The ${client.provider.name} request failed.`, { cause: error });
		}
};
