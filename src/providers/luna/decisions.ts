import { JudgyError } from '../../utils/error.ts';
import { InputContextTypeEnum } from '../../utils/context.ts';
import { QuestionKindEnum } from '../../questions/types.ts';
import { BaseProvider } from '../base.ts';
import type { InputContext } from '../../utils/context.ts';
import type {
	Answer,
	ChoiceQuestion,
	Question,
	Refusal,
	ScoreQuestion
} from '../../questions/types.ts';
import type { ProviderResponse } from '../base.ts';
import type {
	LunaAnswer,
	LunaImagePart,
	LunaQuestion,
	LunaRequest,
	LunaResponse,
	LunaTextPart
} from './types.ts';

const LUNA_TYPES: Readonly<Record<QuestionKindEnum, string>> = {
	[QuestionKindEnum.Bool]: 'predicate',
	[QuestionKindEnum.Choice]: 'choice',
	[QuestionKindEnum.Score]: 'score',
	[QuestionKindEnum.Box]: 'box'
};

export class LunaDecisionsProvider extends BaseProvider<LunaRequest, LunaResponse> {
	readonly name: string = 'custom';
	override readonly allowedQuestions = [
		QuestionKindEnum.Bool,
		QuestionKindEnum.Choice,
		QuestionKindEnum.Score
	];

	protected readonly createRequest = (
		context: readonly InputContext[],
		questions: Readonly<Record<string, Question>>
	): LunaRequest => ({
		model: this.model,
		input: [{ role: 'user', content: context.map(this.createContentPart) }],
		questions: Object.values(questions).map(this.createQuestion)
	});

	protected readonly readResponse = (
		response: LunaResponse,
		questions: Readonly<Record<string, Question>>
	): ProviderResponse => {
		const byName = Object.fromEntries(response.answers.map((answer) => [answer.name, answer]));
		const answers = Object.entries(questions).map(
			([key, question], index): [string, Answer | Refusal] => {
				const raw = byName[`q${index}`];
				if (raw?.type === 'refusal') return [key, { refused: 'refusal' }];
				if (raw?.type !== LUNA_TYPES[question.kind])
					throw new JudgyError(`No ${question.kind} answer to "${key}".`);
				return [key, this.readAnswer(question, raw)];
			}
		);
		return { answers: Object.fromEntries(answers), tokens: response.usage?.input_tokens };
	};

	private readonly createContentPart = (part: InputContext): LunaTextPart | LunaImagePart =>
		part.type === InputContextTypeEnum.Text
			? { type: 'input_text', text: part.value }
			: {
					type: 'input_image',
					image_url: `data:image/${this.guessImageFormat(part.value)};base64,${part.value}`
				};

	private readonly createQuestion = (question: Question, index: number): LunaQuestion => {
		const base = {
			type: LUNA_TYPES[question.kind],
			name: `q${index}`,
			instructions: question.prompt
		};
		if (question.kind === QuestionKindEnum.Choice)
			return {
				...base,
				choices: Object.entries(question.options).map(([value, description]) => ({
					value,
					...(description && { description })
				}))
			};
		if (question.kind === QuestionKindEnum.Score)
			return {
				...base,
				levels: Object.entries(question.levels).map(([name, explanation]) => ({
					label: explanation || name
				}))
			};
		return base;
	};

	private readonly readAnswer = (question: Question, raw: LunaAnswer): Answer => {
		if (question.kind === QuestionKindEnum.Bool)
			return {
				kind: QuestionKindEnum.Bool,
				value: raw.probability >= 0.5,
				probability: raw.probability
			};
		const given = raw.probabilities.map(({ value, probability }) => [`${value}`, probability]);
		return this.pickAnswer(question as ChoiceQuestion | ScoreQuestion, Object.fromEntries(given));
	};
}
