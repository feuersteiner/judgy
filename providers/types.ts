import type { Answer, InputContext, Question, Refusal } from '../questions/types.ts';

export interface ProviderResponse {
	readonly answers: Readonly<Record<string, Answer<unknown> | Refusal>>;
	readonly tokens?: number;
}

export interface Provider {
	readonly name: string;
	readonly answer: (
		context: readonly InputContext[],
		questions: Readonly<Record<string, Question>>
	) => Promise<ProviderResponse>;
}
