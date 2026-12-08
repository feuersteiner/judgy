import { JudgyError } from '../../utils/error.ts';
import { InputContextTypeEnum } from '../../utils/context.ts';
import { QuestionKindEnum } from '../../questions/types.ts';
import { BaseProvider } from '../base.ts';
import { SYSTEM_ONE_TYPES } from './types.ts';
import type { InputContext } from '../../utils/context.ts';
import type { Answer, Question } from '../../questions/types.ts';
import type { ProviderResponse } from '../base.ts';
import type {
	SystemOneAnswer,
	SystemOneAsset,
	SystemOneQuestion,
	SystemOneRequest,
	SystemOneResponse
} from './types.ts';

export abstract class BaseSystemOneProvider<Request, Response> extends BaseProvider<
	Request,
	Response
> {
	protected readonly createState = (texts: readonly string[]) =>
		texts.length === 1 ? texts.join('') : texts;

	private readonly createCriteria = (question: Question, blank: '' | null) => {
		if (question.kind === QuestionKindEnum.Choice)
			return Object.fromEntries(
				Object.entries(question.options).map(([option, explanation]) => [
					option,
					explanation || blank
				])
			);
		if (question.kind === QuestionKindEnum.Score)
			return Object.entries(question.levels).map(([name, explanation]) => explanation || name);
		return undefined;
	};

	protected readonly createSystemOneQuestions = (
		questions: Readonly<Record<string, Question>>,
		blank: '' | null = null
	): Readonly<Record<string, SystemOneQuestion>> =>
		Object.fromEntries(
			Object.values(questions).map((question, index) => [
				`q${index}`,
				{
					type: SYSTEM_ONE_TYPES[question.kind],
					instructions: question.prompt,
					criteria: this.createCriteria(question, blank)
				}
			])
		);

	private readonly readSystemOneAnswer = (question: Question, raw: SystemOneAnswer): Answer => {
		if (question.kind === QuestionKindEnum.Bool)
			return { kind: QuestionKindEnum.Bool, value: raw.noul >= 0.5, probability: raw.noul };
		if (question.kind === QuestionKindEnum.Box)
			return { kind: QuestionKindEnum.Box, value: raw.box, probability: raw.confidence ?? NaN };
		return this.pickAnswer(question, raw.probabilities);
	};

	protected readonly readSystemOneAnswers = (
		wire: Readonly<Record<string, SystemOneAnswer>>,
		questions: Readonly<Record<string, Question>>
	): Readonly<Record<string, Answer>> =>
		Object.fromEntries(
			Object.entries(questions).map(([key, question], index) => {
				const raw = wire[`q${index}`];
				if (raw?.type !== SYSTEM_ONE_TYPES[question.kind])
					throw new JudgyError(`No ${question.kind} answer to "${key}".`);
				return [key, this.readSystemOneAnswer(question, raw)];
			})
		);

	protected readonly createSystemOneRequest = (
		context: readonly InputContext[],
		questions: Readonly<Record<string, Question>>
	): SystemOneRequest => {
		const assets: Record<string, SystemOneAsset> = {};
		const state = context.map((part) => {
			if (part.type === InputContextTypeEnum.Text) return part.value;
			const placeholder = crypto.randomUUID();
			assets[placeholder] = {
				type: 'image',
				format: this.guessImageFormat(part.value),
				data_base64: part.value
			};
			return placeholder;
		});
		return {
			model: this.model,
			state: this.createState(state),
			questions: this.createSystemOneQuestions(questions),
			...(Object.keys(assets).length > 0 && { assets })
		};
	};

	protected readonly readSystemOneResponse = (
		response: SystemOneResponse,
		questions: Readonly<Record<string, Question>>
	): ProviderResponse => ({
		answers: this.readSystemOneAnswers(response.answers, questions),
		tokens: response.usage && response.usage.input_tokens + response.usage.output_tokens
	});
}
