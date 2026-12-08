export { JudgyError } from './utils/error.ts';
export { QuestionKindEnum } from './questions/types.ts';
export { InputContextTypeEnum } from './utils/context.ts';
export { JudgyChain } from './chain.ts';
import { JudgyError } from './utils/error.ts';
import { JudgyChain } from './chain.ts';
import type { InputContext } from './utils/context.ts';
import type { Question } from './questions/types.ts';
import type { Provider } from './providers/types.ts';
import type { JudgyParams } from './types.ts';

const DEFAULT_PARAMS: JudgyParams = { yes: 0.7, no: 0.3, log: () => {} };
const RETRIES = 2;

export class Judgy implements JudgyParams {
	private readonly provider: Provider;
	readonly yes: number;
	readonly no: number;
	readonly log: JudgyParams['log'];

	/** A client on your own provider. `yes` and `no` default to 0.7 and 0.3. */
	constructor(provider: Provider, params: Partial<JudgyParams> = {}) {
		const { yes, no, log } = { ...DEFAULT_PARAMS, ...params };
		this.provider = provider;
		this.yes = yes;
		this.no = no;
		this.log = log;
		if (this.no >= this.yes)
			throw new JudgyError(`no (${this.no}) must be below yes (${this.yes}).`);
	}

	/** Starts an empty chain of context and questions. Nothing is sent before `run()`. */
	readonly chain = () => new JudgyChain(this.run);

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

	private readonly run: Provider['run'] = async (parts, questions) => {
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
			const response = await Array.from({ length: RETRIES }).reduce(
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
