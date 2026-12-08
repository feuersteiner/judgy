import { InputContextTypeEnum } from '../../utils/context.ts';
import { QuestionKindEnum } from '../../questions/types.ts';
import { BaseSystemOneProvider } from './base.ts';
import type { InputContext } from '../../utils/context.ts';
import type { Question } from '../../questions/types.ts';
import type { ProviderResponse } from '../base.ts';
import type { SystemOneAnswer, SystemOneQuestion } from './types.ts';

interface GeminiTextPart {
	readonly type: 'text';
	readonly text: string;
}

interface GeminiImagePart {
	readonly type: 'image';
	readonly data: string;
	readonly mime_type: string;
}

interface GeminiRequest {
	readonly model: string;
	readonly input: readonly (GeminiTextPart | GeminiImagePart)[];
	readonly questions: Readonly<Record<string, SystemOneQuestion>>;
}

interface GeminiResponse {
	readonly answers: Readonly<Record<string, SystemOneAnswer>>;
	readonly usage?: { readonly total_tokens?: number };
	readonly prompt_feedback?: { readonly block_reason?: string };
}

export class GoogleProvider extends BaseSystemOneProvider<GeminiRequest, GeminiResponse> {
	readonly name = 'google';
	override readonly allowedQuestions = [
		QuestionKindEnum.Bool,
		QuestionKindEnum.Choice,
		QuestionKindEnum.Score
	];
	protected override readonly questionLimit = 1000;

	constructor(key: string, model: string) {
		super({
			url: 'https://generativelanguage.googleapis.com/v1beta/decisions',
			model,
			headers: { 'x-goog-api-key': key }
		});
	}

	protected readonly createRequest = (
		context: readonly InputContext[],
		questions: Readonly<Record<string, Question>>
	): GeminiRequest => ({
		model: this.model,
		input: context.map((part, index) =>
			part.type === InputContextTypeEnum.Text
				? {
						type: 'text',
						text:
							context[index - 1]?.type === InputContextTypeEnum.Text
								? `\n\n${part.value}`
								: part.value
					}
				: {
						type: 'image',
						data: part.value,
						mime_type: `image/${this.guessImageFormat(part.value)}`
					}
		),
		questions: this.createSystemOneQuestions(questions, '')
	});

	protected readonly readResponse = (
		response: GeminiResponse,
		questions: Readonly<Record<string, Question>>
	): ProviderResponse => {
		const { answers, usage, prompt_feedback } = response;
		const refused = prompt_feedback?.block_reason;
		if (refused)
			return {
				answers: Object.fromEntries(Object.keys(questions).map((key) => [key, { refused }]))
			};
		return { answers: this.readSystemOneAnswers(answers, questions), tokens: usage?.total_tokens };
	};
}
