import { JudgyError } from '../../errors.ts';
import type {
	Answer,
	ChoiceQuestion,
	InputContext,
	Question,
	ScoreQuestion
} from '../../questions/types.ts';
import { imageFormat } from '../image.ts';
import { pick } from '../pick.ts';
import type { Format } from '../types.ts';
import type { LunaAnswer, LunaResponse } from './types.ts';

const types = { bool: 'predicate', choice: 'choice', score: 'score', box: 'box' } as const;

const content = (part: InputContext) =>
	part.type === 'text'
		? { type: 'input_text', text: part.text }
		: {
				type: 'input_image',
				image_url: `data:image/${imageFormat(part.base64)};base64,${part.base64}`
			};

const question = (question: Question, index: number) => {
	const base = { type: types[question.kind], name: `q${index}`, instructions: question.prompt };
	if (question.kind === 'choice')
		return {
			...base,
			choices: Object.entries(question.options).map(([value, description]) => ({
				value,
				...(description && { description })
			}))
		};
	if (question.kind === 'score')
		return { ...base, levels: question.levels.map((label) => ({ label })) };
	return base;
};

const read = (question: Question, raw: LunaAnswer): Answer<unknown> => {
	if (question.kind === 'bool')
		return { value: raw.probability >= 0.5, probability: raw.probability };
	const given = raw.probabilities.map(({ value, probability }) => [`${value}`, probability]);
	return pick(question as ChoiceQuestion | ScoreQuestion, Object.fromEntries(given));
};

export const decisions = (model: string): Format<LunaResponse> => ({
	request: (context, asked) => ({
		model,
		input: [{ role: 'user', content: context.map(content) }],
		questions: Object.values(asked).map(question)
	}),
	response: (json, asked) => {
		const byName = Object.fromEntries(json.answers.map((answer) => [answer.name, answer]));
		const answers = Object.entries(asked).map(([key, question], index) => {
			const raw = byName[`q${index}`];
			if (raw?.type === 'refusal') return [key, { refused: 'refusal' }];
			if (raw?.type !== types[question.kind])
				throw new JudgyError(`No ${question.kind} answer to "${key}".`);
			return [key, read(question, raw)];
		});
		return { answers: Object.fromEntries(answers), tokens: json.usage?.input_tokens };
	}
});
