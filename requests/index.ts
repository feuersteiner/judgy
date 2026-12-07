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

const permanent = ({ status = 0 }: JudgyError) => status >= 400 && status < 500 && status !== 429;

export const ask = async (
	client: Client,
	context: readonly InputContext[],
	questions: Readonly<Record<string, Question>>
) => {
	for (let attempt = 1; ; attempt++)
		try {
			return await send(client, context, questions);
		} catch (error) {
			const failure =
				error instanceof JudgyError
					? error
					: new JudgyError(`The ${client.provider.name} request failed.`, { cause: error });
			if (attempt === attempts || permanent(failure)) throw failure;
		}
};
