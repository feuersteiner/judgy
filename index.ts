import { JudgyError } from './errors.ts';
import type { Provider } from './providers/types.ts';
import { context } from './questions/index.ts';
import type { Client, Options } from './requests/types.ts';

export class Judgy {
	private readonly client: Client;

	/** A client on your own provider. `yes` and `no` default to 0.7 and 0.3. */
	constructor(provider: Provider, { yes = 0.7, no = 0.3, log }: Options = {}) {
		if (no >= yes) throw new JudgyError(`no (${no}) must be below yes (${yes}).`);
		this.client = { provider, yes, no, log };
	}

	/** Starts a chain of questions about the text. Nothing is sent before `run()`. */
	context = (text: string) => context(this.client, text);
}

export { JudgyError };
export { bool, box, choice, score } from './questions/kinds.ts';
export type * from './types.ts';
