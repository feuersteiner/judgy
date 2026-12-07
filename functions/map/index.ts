import type { Question, Refusal } from '../../questions/types.ts';
import { ask } from '../../requests/index.ts';
import type { Client } from '../../requests/types.ts';
import type { Items } from '../../types.ts';
import type { AnswerOf } from './types.ts';

export const map = async <Kind extends Question>(client: Client, items: Items, question: Kind) => {
	const pairs = Object.entries(items).map(async ([key, text]) => {
		const { answer } = await ask(client, [{ type: 'text', text }], { answer: question });
		return [key, answer];
	});
	return Object.fromEntries(await Promise.all(pairs)) as Record<string, AnswerOf<Kind> | Refusal>;
};
