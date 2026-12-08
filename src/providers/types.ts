import type { InputContext, InputContextTypeEnum } from '../utils/context.ts';
import type { Answer, Question, QuestionKindEnum, Refusal } from '../questions/types.ts';

export interface ProviderResponse {
	readonly answers: Readonly<Record<string, Answer | Refusal>>;
	readonly tokens?: number;
}

export interface Provider {
	readonly name: string;
	readonly allowedInputs: readonly InputContextTypeEnum[];
	readonly allowedQuestions: readonly QuestionKindEnum[];
	readonly run: (
		context: readonly InputContext[],
		questions: Readonly<Record<string, Question>>
	) => Promise<ProviderResponse>;
}
