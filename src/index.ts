export { JudgyError } from './utils/error.ts';
export { QuestionKindEnum } from './questions/types.ts';
export { InputContextTypeEnum } from './utils/context.ts';
import { JudgyError } from './utils/error.ts';
import { context } from './chain/index.ts';
import type { InputContext } from './utils/context.ts';
import type { Provider } from './providers/types.ts';
import type { Question } from './questions/types.ts';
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

	/** Starts a chain of questions about the text. Nothing is sent before `run()`. */
	readonly context = (text: string) => context(this.send, text);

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

	private readonly send = async (
		parts: readonly InputContext[],
		questions: Readonly<Record<string, Question>>
	) => {
		const allowed = this.validate(parts);
		const request = () => this.provider.run(allowed, questions);
		const start = performance.now();
		try {
			const { answers, tokens } = await Array.from({ length: RETRIES }).reduce(
				(result: ReturnType<typeof request>) => result.catch(request),
				request()
			);
			const duration = performance.now() - start;
			this.report({
				provider: this.provider.name,
				questions: Object.keys(questions).length,
				tokens,
				duration
			});
			return answers;
		} catch (error) {
			throw error instanceof JudgyError
				? error
				: new JudgyError(`The ${this.provider.name} request failed.`, { cause: error });
		}
	};
}
