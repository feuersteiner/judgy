import type { AnyQuestion } from '../../question/types.ts';
import type { SystemOneStyle } from './types.ts';

export const wireTypes = { bool: 'noul', choice: 'choice', score: 'score' } as const;

/**
 * The key a question travels under. Keys never reach the model, so short index keys
 * sidestep each provider's own key rules and any id the caller picks still works.
 */
export const wireKey = (index: number): string => `q${index}`;

const criteria = (question: AnyQuestion, style: SystemOneStyle): unknown => {
	switch (question.kind) {
		case 'bool':
			if (!question.criteria) return undefined;
			if (style === 'typesafe') return question.criteria;
			return {
				true_description: question.criteria.true,
				false_description: question.criteria.false
			};
		case 'choice':
			return Object.fromEntries(
				question.options.map((option) => [
					option,
					question.criteria?.[option] ?? (style === 'google' ? '' : null)
				])
			);
		case 'score':
			return question.levels;
	}
};

/** The `questions` map of a System One request. */
export const systemOneQuestions = (
	questions: readonly AnyQuestion[],
	style: SystemOneStyle
): Record<string, unknown> =>
	Object.fromEntries(
		questions.map((question, index) => [
			wireKey(index),
			{
				type: wireTypes[question.kind],
				instructions: question.prompt,
				criteria: criteria(question, style)
			}
		])
	);
