export { JudgyError } from './utils/error.ts';
export { QuestionKindEnum } from './questions/types.ts';
export { InputContextTypeEnum } from './utils/context.ts';
export { JudgyChain } from './functions/chain.ts';
export * from './providers/index.ts';
export * from './questions/index.ts';
import { JudgyError } from './utils/error.ts';
import { JudgyChain } from './functions/chain.ts';
import { map } from './functions/map.ts';
import { filter } from './functions/filter.ts';
import { some } from './functions/some.ts';
import { every } from './functions/every.ts';
import { find } from './functions/find.ts';
import { rank } from './functions/rank.ts';
import * as providers from './providers/index.ts';
import type { InputContext } from './utils/context.ts';
import type { Question } from './questions/types.ts';
import type { BaseProvider, ProviderConfig } from './providers/index.ts';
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
	readonly chain = () => new JudgyChain(this.run);

	/** Asks one question about each item, in parallel, and resolves to the answers by key. */
	readonly map = <Kind extends Question>(items: Readonly<Record<string, string>>, question: Kind) =>
		map(this, items, question);

	/** Keeps the items where the predicate is `yes`, as `{ key: text }`. */
	readonly filter = (items: Readonly<Record<string, string>>, predicate: string) =>
		filter(this, items, predicate);

	/** Whether the predicate is `yes` for at least one item. */
	readonly some = (items: Readonly<Record<string, string>>, predicate: string) =>
		some(this, items, predicate);

	/** Whether the predicate is `yes` for every item. `true` when there are none. */
	readonly every = (items: Readonly<Record<string, string>>, predicate: string) =>
		every(this, items, predicate);

	/** The item most likely to match the description, as `[key, text]`, if it is `yes`. */
	readonly find = (items: Readonly<Record<string, string>>, description: string) =>
		find(this, items, description);

	/** Every item as `[key, text]`, from most to least likely to meet the criterion. */
	readonly rank = (items: Readonly<Record<string, string>>, criterion: string) =>
		rank(this, items, criterion);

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
