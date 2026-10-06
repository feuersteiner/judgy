import { dataUrl } from '../../context/image.ts';
import type { Context } from '../../context/types.ts';
import type { AnyQuestion } from '../../question/types.ts';

/**
 * One question in OpenAI's format. A bool with criteria becomes a choice between `true` and
 * `false`, because predicates take no descriptions. Score levels have no separate label in
 * judgy, so each level's text is its label.
 */
export const lunaQuestion = (question: AnyQuestion): unknown => {
	const base = { name: question.id, instructions: question.prompt };
	switch (question.kind) {
		case 'bool':
			if (!question.criteria) return { type: 'predicate', ...base };
			return {
				type: 'choice',
				...base,
				choices: [
					{ value: true, description: question.criteria.true },
					{ value: false, description: question.criteria.false }
				]
			};
		case 'choice':
			return {
				type: 'choice',
				...base,
				choices: question.options.map((value) => ({
					value,
					description: question.criteria?.[value]
				}))
			};
		case 'score':
			return { type: 'score', ...base, levels: question.levels.map((label) => ({ label })) };
	}
};

/** A lone text goes as a string; anything else as one user message with ordered parts. */
export const lunaInput = ({ parts }: Context): unknown => {
	const [only] = parts;
	if (parts.length === 1 && only?.type === 'text') return only.text;
	const content = parts.map((part) =>
		part.type === 'text'
			? { type: 'input_text', text: part.text }
			: { type: 'input_image', image_url: dataUrl(part) }
	);
	return [{ role: 'user', content }];
};
