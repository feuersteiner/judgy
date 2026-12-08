import { JudgyError } from '../utils/error.ts';
import { InputContextTypeEnum } from '../utils/context.ts';
import { QuestionKindEnum } from '../questions/types.ts';
import type { InputContext } from '../utils/context.ts';
import type {
	Answer,
	ChoiceQuestion,
	Question,
	Refusal,
	ScoreQuestion
} from '../questions/types.ts';

export interface ProviderResponse {
	readonly answers: Readonly<Record<string, Answer | Refusal>>;
	readonly tokens?: number;
}

export interface ProviderConfig {
	readonly url: string;
	readonly model: string;
	readonly key?: string;
	readonly headers?: Readonly<Record<string, string>>;
}

export abstract class BaseProvider<Request, Response> {
	abstract readonly name: string;
	protected abstract readonly createRequest: (
		context: readonly InputContext[],
		questions: Readonly<Record<string, Question>>
	) => Request;
	protected abstract readonly readResponse: (
		response: Response,
		questions: Readonly<Record<string, Question>>
	) => ProviderResponse;
	/** The endpoint every request is POSTed to. */
	protected readonly url: string;
	/** The model every request asks for. */
	protected readonly model: string;
	/** Headers sent with every request, after `Content-Type`. */
	protected readonly headers: Readonly<Record<string, string>>;
	/** The context types this provider takes, text and image by default. */
	readonly allowedInputs = [InputContextTypeEnum.Text, InputContextTypeEnum.Image];

	readonly allowedQuestions: readonly QuestionKindEnum[] = [];
	protected readonly questionLimit = Infinity;

	/** A provider that POSTs its JSON requests for `model` to `url`, with `key` as a Bearer token and `headers`. */
	constructor({ url, model, key, headers }: ProviderConfig) {
		this.url = url;
		this.model = model;
		this.headers = { ...(key !== undefined && { Authorization: `Bearer ${key}` }), ...headers };
	}

	/** POSTs the first `questionLimit` questions and refuses the rest; rejects with `JudgyError` on a non-OK status. */
	readonly run = async (
		context: readonly InputContext[],
		questions: Readonly<Record<string, Question>>
	): Promise<ProviderResponse> => {
		const entries = Object.entries(questions);
		const refused = `${this.name} takes at most ${this.questionLimit} questions, got ${entries.length}.`;
		if (entries.length > this.questionLimit) console.error(new JudgyError(refused));
		const sent = Object.fromEntries(entries.slice(0, this.questionLimit));
		const refusals = entries.slice(this.questionLimit).map(([key]) => [key, { refused }] as const);
		const response = await fetch(this.url, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', ...this.headers },
			body: JSON.stringify(this.createRequest(context, sent))
		});
		if (!response.ok)
			throw new JudgyError(
				`${this.name} responded with HTTP ${response.status}: ${await response.text()}`,
				{ status: response.status }
			);
		const result = this.readResponse((await response.json()) as Response, sent);
		return { ...result, answers: { ...result.answers, ...Object.fromEntries(refusals) } };
	};

	/** Guesses `png` or `jpeg` from the start of a base64 image. */
	protected readonly guessImageFormat = (base64: string) =>
		base64.startsWith('iVBOR') ? 'png' : 'jpeg';

	/** Picks the most probable option or level, keyed in `given` by option name or level index. */
	protected readonly pickAnswer = (
		question: ChoiceQuestion | ScoreQuestion,
		given: Readonly<Record<string, number>>
	): Answer => {
		const isChoice = question.kind === QuestionKindEnum.Choice;
		const keys = Object.keys(isChoice ? question.options : question.levels);
		const names = isChoice ? keys : keys.map((_, level) => `${level}`);
		const chances = names.map((name) => given[name] ?? 0);
		const index = chances.indexOf(Math.max(...chances));
		const probability = chances[index] ?? 0;
		if (!isChoice) return { kind: QuestionKindEnum.Score, value: index, probability };
		const probabilities = Object.fromEntries(names.map((name) => [name, given[name] ?? 0]));
		return { kind: QuestionKindEnum.Choice, value: names[index] ?? '', probability, probabilities };
	};
}
