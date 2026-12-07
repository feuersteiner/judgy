import type { Answer, InputContext, Question, Refusal } from '../questions/types.ts';

export type Questions = Readonly<Record<string, Question>>;

export interface ProviderResponse {
	readonly answers: Readonly<Record<string, Answer<unknown> | Refusal>>;
	readonly tokens?: number;
}

export interface Provider {
	readonly name: string;
	readonly answer: (
		context: readonly InputContext[],
		questions: Questions
	) => Promise<ProviderResponse>;
}

export interface Format<Json> {
	readonly request: (context: readonly InputContext[], questions: Questions) => unknown;
	readonly response: (json: Json, questions: Questions) => ProviderResponse;
}

export interface Endpoint {
	readonly name: string;
	readonly url: string;
	readonly headers: Readonly<Record<string, string>>;
	readonly limit?: number;
	readonly box?: boolean;
}
