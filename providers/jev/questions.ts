import type { Question } from '../../questions/types.ts';
import type { Questions } from '../types.ts';

export const types = { bool: 'noul', choice: 'choice', score: 'score', box: 'box' } as const;

const criteria = (question: Question) => {
	if (question.kind === 'choice')
		return Object.fromEntries(question.options.map((option) => [option, '']));
	if (question.kind === 'score') return question.levels;
	return undefined;
};

export const questions = (asked: Questions) =>
	Object.fromEntries(
		Object.values(asked).map((question, index) => [
			`q${index}`,
			{ type: types[question.kind], instructions: question.prompt, criteria: criteria(question) }
		])
	);
