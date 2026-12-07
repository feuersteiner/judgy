import { JudgyError } from './errors.ts';
import type { Provider } from './providers/types.ts';
import type { Client, Options } from './requests/types.ts';

export class Judgy {
	private readonly client: Client;

	/** A client on your own provider. `yes` and `no` default to 0.7 and 0.3. */
	constructor(provider: Provider, { yes = 0.7, no = 0.3, log }: Options = {}) {
		if (no >= yes) throw new JudgyError(`no (${no}) must be below yes (${yes}).`);
		this.client = { provider, yes, no, log };
	}
}

export { JudgyError };
export type * from './types.ts';
