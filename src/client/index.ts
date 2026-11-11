import { ClefProvider } from '../providers/clef.ts';
import { GoogleProvider } from '../providers/google.ts';
import { JevProvider } from '../providers/jev/index.ts';
import { LunaProvider } from '../providers/luna/index.ts';
import { JudgyClient } from './judgy.ts';
import type { Fetch, JudgyFactory, JudgyOptions } from './types.ts';

/** Entry point: `createJudgy().jev(key, model)` returns a ready client. */
export const createJudgy = (options: JudgyOptions = {}): JudgyFactory => {
	// Looked up on each call, so a global `fetch` replaced later is still used.
	const fetch: Fetch = options.fetch ?? ((input, init) => globalThis.fetch(input, init));
	return {
		jev: (key, model) => new JudgyClient(new JevProvider(key, model, fetch)),
		luna: (key, model) => new JudgyClient(new LunaProvider(key, model, fetch)),
		google: (key, model) => new JudgyClient(new GoogleProvider(key, model, fetch)),
		clef: (key, model, accountId) => new JudgyClient(new ClefProvider(key, model, accountId, fetch))
	};
};
