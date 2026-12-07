import { JudgyError } from './errors.ts';
import { clef } from './providers/clef/index.ts';
import { custom } from './providers/custom/index.ts';
import type { CustomConfig } from './providers/custom/types.ts';
import { google } from './providers/google/index.ts';
import { jev } from './providers/jev/index.ts';
import { luna } from './providers/luna/index.ts';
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

	/** A client on Jev, by TypeSafe. */
	static jev = (key: string, model: string, options?: Options) =>
		new Judgy(jev(key, model), options);

	/** A client on GPT Luna decisions, by OpenAI. */
	static luna = (key: string, model: string, options?: Options) =>
		new Judgy(luna(key, model), options);

	/** A client on Gemini decisions, by Google. */
	static google = (key: string, model: string, options?: Options) =>
		new Judgy(google(key, model), options);

	/** A client on Clef, on Cloudflare Workers AI. */
	static clef = (key: string, model: string, accountId: string, options?: Options) =>
		new Judgy(clef(key, model, accountId), options);

	/** A client on your own endpoint that speaks the `systemone` or `luna` format. */
	static custom = (config: CustomConfig, options?: Options) => new Judgy(custom(config), options);

	/** Starts a chain of questions about the text. Nothing is sent before `run()`. */
	context = (text: string) => context(this.client, text);
}

export { JudgyError };
export type * from './types.ts';
