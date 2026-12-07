import { ask } from '../requests/index.ts';
import type { Client } from '../requests/types.ts';
import { bool, box, choice, score } from './kinds.ts';
import type { Chain, InputContext, Question } from './types.ts';

const chain = <Answers>(
	client: Client,
	parts: readonly InputContext[],
	questions: Readonly<Record<string, Question>>
): Chain<Answers> => {
	const add = <Next>(key: string, question: Question) =>
		chain<Next>(client, parts, { ...questions, [key]: question });
	return {
		text: (text) => chain(client, [...parts, { type: 'text', text }], questions),
		image: (base64) => chain(client, [...parts, { type: 'image', base64 }], questions),
		bool: (key, prompt) => add(key, bool(prompt)),
		choice: (key, prompt, options) => add(key, choice(prompt, options)),
		score: (key, prompt, levels) => add(key, score(prompt, levels)),
		box: (key, prompt) => add(key, box(prompt)),
		run: async () => (await ask(client, parts, questions)) as Answers
	};
};

export const context = (client: Client, text: string) =>
	chain<object>(client, [{ type: 'text', text }], {});
