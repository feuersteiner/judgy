import { chance } from '../../questions/chance.ts';
import { bool } from '../../questions/kinds.ts';
import { ask } from '../../requests/index.ts';
import type { Client } from '../../requests/types.ts';

export const tag = async (client: Client, text: string, tags: Record<string, string>) => {
	const entries = Object.entries(tags);
	if (!entries.length) return [];
	const questions = Object.fromEntries(entries.map(([name, prompt]) => [name, bool(prompt)]));
	const answers = await ask(client, [{ type: 'text', text }], questions);
	return Object.keys(tags).filter((name) => chance(answers[name]!) >= client.yes);
};
