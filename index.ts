import { JudgyError } from './errors.ts';
import type { Provider } from './providers/types.ts';
import type { Client, Options } from './requests/types.ts';

export class Judgy {
	private readonly client: Client;

	constructor(provider: Provider, { yes = 0.7, no = 0.3, log }: Options = {}) {
		if (no >= yes) throw new JudgyError(`no (${no}) must be below yes (${yes}).`);
		this.client = { provider, yes, no, log };
	}
}

export { JudgyError };
export { bool, box, choice, score } from './questions/kinds.ts';
export type * from './types.ts';
