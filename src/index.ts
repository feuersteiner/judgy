import { JudgyError } from '#utils';
import * as functions from '#functions';
import * as providers from '#providers';
import type { InputContext } from '#utils';
import type { Question } from '#questions';
import type { BaseProvider, ProviderConfig } from '#providers';
import { DEFAULT_PARAMS, DEFAULT_RETRIES, type JudgyParams } from './types.ts';

export class Judgy implements JudgyParams {
	private readonly provider: BaseProvider<unknown, never>;
	readonly yes: number;
	readonly no: number;
	readonly log: JudgyParams['log'];

	/** A client on your own provider. `yes` and `no` default to 0.7 and 0.3. */
	constructor(provider: BaseProvider<unknown, never>, params: Partial<JudgyParams> = {}) {
		const { yes, no, log } = { ...DEFAULT_PARAMS, ...params };
		this.provider = provider;
		this.yes = yes;
		this.no = no;
		this.log = log;
		if (this.no >= this.yes)
			throw new JudgyError(`no (${this.no}) must be below yes (${this.yes}).`);
	}

	/** A Judgy on Jev, by TypeSafe. */
	static readonly jev = (key: string, model: string, params?: Partial<JudgyParams>) =>
		new Judgy(new providers.JevProvider(key, model), params);

	/** A Judgy on GPT Luna decisions, by OpenAI. */
	static readonly luna = (key: string, model: string, params?: Partial<JudgyParams>) =>
		new Judgy(new providers.LunaProvider(key, model), params);

	/** A Judgy on Gemini decisions, by Google. */
	static readonly google = (key: string, model: string, params?: Partial<JudgyParams>) =>
		new Judgy(new providers.GoogleProvider(key, model), params);

	/** A Judgy on Clef, on Cloudflare Workers AI. */
	static readonly clef = (
		key: string,
		model: string,
		accountId: string,
		params?: Partial<JudgyParams>
	) => new Judgy(new providers.ClefProvider(key, model, accountId), params);

	/** A Judgy on your own endpoint that speaks the SystemOne format. */
	static readonly customSystemOne = (config: ProviderConfig, params?: Partial<JudgyParams>) =>
		new Judgy(new providers.SystemOneProvider(config), params);

	/** A Judgy on your own endpoint that speaks the Luna decisions format. */
	static readonly customLuna = (config: ProviderConfig, params?: Partial<JudgyParams>) =>
		new Judgy(new providers.LunaDecisionsProvider(config), params);

	/** Starts an empty chain of context and questions. Nothing is sent before `run()`. */
	readonly chain = () => new functions.JudgyChain(this.run);

	/** Asks one question about each item, in parallel, and resolves to the answers by key. */
	readonly map = <Kind extends Question>(items: Readonly<Record<string, string>>, question: Kind) =>
		functions.map(this, items, question);

	/** Keeps the items where the predicate is `yes`, as `{ key: text }`. */
	readonly filter = (items: Readonly<Record<string, string>>, predicate: string) =>
		functions.filter(this, items, predicate);

	/** Whether the predicate is `yes` for at least one item. */
	readonly some = (items: Readonly<Record<string, string>>, predicate: string) =>
		functions.some(this, items, predicate);

	/** Whether the predicate is `yes` for every item. `true` when there are none. */
	readonly every = (items: Readonly<Record<string, string>>, predicate: string) =>
		functions.every(this, items, predicate);

	/** The item most likely to match the description, as `[key, text]`, if it is `yes`. */
	readonly find = (items: Readonly<Record<string, string>>, description: string) =>
		functions.find(this, items, description);

	/** Every item as `[key, text]`, from most to least likely to meet the criterion. */
	readonly rank = (items: Readonly<Record<string, string>>, criterion: string) =>
		functions.rank(this, items, criterion);

	/** The names in `tags`, `{ name: description }`, whose description is `yes` for `text`. */
	readonly tag = (text: string, tags: Readonly<Record<string, string>>) =>
		functions.tag(this, text, tags);

	/** Whether `first` and `second` are `as` given, as `{ value, probability }`. */
	readonly match = (
		first: string,
		second: string,
		as?: string,
		options?: { firstLabel?: string; secondLabel?: string; prompt?: string }
	) => functions.match(this, first, second, as, options);

	/** The lines of `source` that prove the statement and those that contradict it, each best first. */
	readonly cite = (
		source: string,
		statement: string,
		options?: { provesPrompt?: string; contradictsPrompt?: string; confidence?: number }
	) => functions.cite(this, source, statement, options);

	private readonly report = (entry: unknown) =>
		Promise.resolve(entry)
			.then(this.log)
			.catch(() => undefined);

	private readonly validate = (parts: readonly InputContext[]) =>
		parts.filter(({ type }) => {
			const allowed = this.provider.allowedInputs.includes(type);
			if (!allowed)
				this.report(new JudgyError(`${this.provider.name} does not take ${type} input.`));
			return allowed;
		});

	private readonly refuse = (questions: Readonly<Record<string, Question>>) =>
		Object.entries(questions)
			.filter(([, { kind }]) => !this.provider.allowedQuestions.includes(kind))
			.map(([key, { kind }]) => {
				const refused = `${this.provider.name} does not answer ${kind} questions.`;
				this.report(new JudgyError(refused));
				return [key, { refused }] as const;
			});

	private readonly run: BaseProvider<unknown, never>['run'] = async (parts, questions) => {
		const allowed = this.validate(parts);
		const refused = this.refuse(questions);
		const refusals = Object.fromEntries(refused);
		const asked = Object.fromEntries(
			Object.entries(questions).filter(([key]) => !Object.hasOwn(refusals, key))
		);
		if (refused.length && !Object.keys(asked).length) return { answers: refusals };
		const request = () => this.provider.run(allowed, asked);
		const start = performance.now();
		try {
			const response = await Array.from({ length: DEFAULT_RETRIES }).reduce(
				(result: ReturnType<typeof request>) => result.catch(request),
				request()
			);
			const duration = performance.now() - start;
			this.report({
				provider: this.provider.name,
				questions: Object.keys(asked).length,
				tokens: response.tokens,
				duration
			});
			return { ...response, answers: { ...response.answers, ...refusals } };
		} catch (error) {
			throw error instanceof JudgyError
				? error
				: new JudgyError(`The ${this.provider.name} request failed.`, { cause: error });
		}
	};
}
