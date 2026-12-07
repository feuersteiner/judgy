import type { ChoiceQuestion, ScoreQuestion } from '../questions/types.ts';

export const pick = (
	question: ChoiceQuestion | ScoreQuestion,
	given: Readonly<Record<string, number>>
) => {
	const names =
		question.kind === 'choice'
			? Object.keys(question.options)
			: question.levels.map((_, level) => `${level}`);
	const chances = names.map((name) => given[name] ?? 0);
	const index = chances.indexOf(Math.max(...chances));
	const probability = chances[index] ?? 0;
	if (question.kind === 'score') return { value: index, probability };
	const probabilities = Object.fromEntries(names.map((name, at) => [name, chances[at]]));
	return { value: names[index], probability, probabilities };
};
