import { JudgyError } from './errors.ts';
import { cite } from './functions/cite/index.ts';
import { every } from './functions/every/index.ts';
import { filter } from './functions/filter/index.ts';
import { findAll } from './functions/find-all/index.ts';
import { find } from './functions/find/index.ts';
import { map } from './functions/map/index.ts';
import { match } from './functions/match/index.ts';
import { rank } from './functions/rank/index.ts';
import type { Rank } from './functions/rank/types.ts';
import { some } from './functions/some/index.ts';
import { tag } from './functions/tag/index.ts';
import { clef } from './providers/clef/index.ts';
import { custom } from './providers/custom/index.ts';
import type { CustomConfig } from './providers/custom/types.ts';
import { google } from './providers/google/index.ts';
import { jev } from './providers/jev/index.ts';
import { luna } from './providers/luna/index.ts';
import type { Provider } from './providers/types.ts';
import { context } from './questions/index.ts';
import type { Question } from './questions/types.ts';
import type { Client, Options } from './requests/types.ts';
import type { CiteOptions, Items } from './types.ts';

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

	/** Asks the question about each item, in parallel, and resolves to `{ key: answer }`. */
	map = <Kind extends Question>(items: Items, question: Kind) => map(this.client, items, question);

	/** Keeps the items where the predicate is `yes`, as `{ key: text }`. */
	filter = (items: Items, predicate: string) => filter(this.client, items, predicate);

	/** Whether the predicate is `yes` for at least one item. */
	some = (items: Items, predicate: string) => some(this.client, items, predicate);

	/** Whether the predicate is `yes` for every item. */
	every = (items: Items, predicate: string) => every(this.client, items, predicate);

	/** The item that fits the description best, as `[key, text]`, or `undefined`. One request. */
	find = (items: Items, description: string) => find(this.client, items, description);

	/** Every item that fits the description, as pairs, best first. One request. */
	findAll = (items: Items, description: string) => findAll(this.client, items, description);

	/** Sorts the items by the criterion, or the options against the text, best first. */
	rank = ((first: Items | string, second: string | Record<string, string>) =>
		rank(this.client, first, second)) as Rank;

	/** The names of the tags that are `yes` for the text, in the order given. One request. */
	tag = (text: string, tags: Record<string, string>) => tag(this.client, text, tags);

	/** Rates two texts as same, related or different. `as` says what same means. */
	match = (a: string, b: string, as?: string) => match(this.client, a, b, as);

	/** The exact passage that proves the statement (breaks it, with `against`), or `undefined`. */
	cite = (text: string, statement: string, options?: CiteOptions) =>
		cite(this.client, text, statement, options);
}

export { JudgyError };
export { bool, box, choice, score } from './questions/kinds.ts';
export type * from './types.ts';
