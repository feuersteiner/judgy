import { bool } from '../../questions/kinds.ts';
import { ask } from '../../requests/index.ts';
import type { Client } from '../../requests/types.ts';

export const tag = async (client: Client, text: string, tags: Record<string, string>) => {
	const questions = Object.fromEntries(
		Object.entries(tags).map(([name, description]) => [name, bool(description)])
	);
	const answers = await ask(client, [{ type: 'text', text }], questions);
	return Object.keys(tags).filter((name) => answers[name]!.probability >= client.yes);
};
