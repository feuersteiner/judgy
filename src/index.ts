export { JudgyError } from './utils/error.ts';
export { QuestionKindEnum } from './questions/types.ts';
export { InputContextTypeEnum } from './utils/context.ts';
import { JudgyError } from './utils/error.ts';
import type { Provider } from './providers/types.ts';
import type { JudgyParams } from './types.ts';

const DEFAULT_PARAMS: JudgyParams = { yes: 0.7, no: 0.3, log: () => {} };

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
}
