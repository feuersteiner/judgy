import { failAll, toJudgyError } from '../answer/index.ts';
import { JudgyError } from '../errors.ts';
import { errorMessage } from './read.ts';
import type { Answer } from '../answer/types.ts';
import type { Fetch } from '../client/types.ts';
import type { Context } from '../context/types.ts';
import type { AnyQuestion } from '../question/types.ts';
import type { ProviderRequest } from './types.ts';

/** Parses the body as JSON. A failed response may carry plain text, which is kept as is. */
const readBody = async (response: Response, name: string): Promise<unknown> => {
	const text = await response.text();
	try {
		return JSON.parse(text);
	} catch (cause) {
		if (!response.ok) return text;
		throw new JudgyError(`${name} returned a response that is not JSON.`, { cause });
	}
};

/**
 * The contract every provider implements.
 *
 * `run` is shared: it sends the request and turns failures into failed answers.
 * A provider only says how to build its request and how to read its response.
 */
export abstract class Provider {
	/** Short provider name, used in error messages. */
	abstract readonly name: string;

	/** The most questions one request may carry. `run` throws past it, before sending. */
	readonly maxQuestions: number = Infinity;

	protected readonly key: string;
	protected readonly model: string;
	protected readonly fetch: Fetch;

	constructor(key: string, model: string, fetch: Fetch) {
		this.key = key;
		this.model = model;
		this.fetch = fetch;
	}

	/** Sends all questions in one request and resolves to answers keyed by question id. */
	async run(context: Context, questions: readonly AnyQuestion[]): Promise<Record<string, Answer>> {
		const { fetch, name } = this;
		let body: unknown;
		try {
			const request = this.buildRequest(context, questions);
			const response = await fetch(request.url, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json', ...request.headers },
				body: JSON.stringify(request.body)
			});
			body = await readBody(response, name);
			if (!response.ok) {
				const detail = errorMessage(body);
				const message = `${name} responded with HTTP ${response.status}${detail ? `: ${detail}` : '.'}`;
				return failAll(
					questions,
					new JudgyError(message, { status: response.status, cause: body })
				);
			}
		} catch (error) {
			return failAll(questions, toJudgyError(error, `The ${name} request failed.`));
		}
		try {
			return this.parseAnswers(body, questions);
		} catch (error) {
			return failAll(questions, toJudgyError(error, `Could not read the ${name} response.`));
		}
	}

	/** Maps the context and questions to this provider's HTTP request. */
	protected abstract buildRequest(
		context: Context,
		questions: readonly AnyQuestion[]
	): ProviderRequest;

	/** Maps this provider's parsed JSON response to answers keyed by question id. */
	protected abstract parseAnswers(
		body: unknown,
		questions: readonly AnyQuestion[]
	): Record<string, Answer>;
}
