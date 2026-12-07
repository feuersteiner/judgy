import type { Answer, InputContext, Question } from '../questions/types.ts';

export interface Reply {
	readonly answers: Readonly<Record<string, Answer<unknown>>>;
	readonly tokens?: number;
}

export interface Provider {
	readonly name: string;
	readonly answer: (
		context: readonly InputContext[],
		questions: Readonly<Record<string, Question>>
	) => Promise<Reply>;
}
