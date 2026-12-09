import type { Judgy } from '../index.ts';
import type { JudgyChain } from './chain.ts';
import type { BoolAnswer, Refusal } from '#questions';

export const tag = async (judgy: Judgy, text: string, tags: Readonly<Record<string, string>>) => {
	const entries = Object.entries(tags);
	if (!entries.length) return [];
	const answers = await entries
		.reduce<JudgyChain<Partial<Record<string, BoolAnswer | Refusal>>>>(
			(chain, [name, description]) => chain.bool(name, description || name),
			judgy.chain().text(text)
		)
		.run();
	return entries
		.map(([name]) => name)
		.filter((name) => {
			const answer = answers[name];
			return answer !== undefined && 'probability' in answer && answer.probability >= judgy.yes;
		});
};
