import type { Answer, Part, Question } from '../questions/types.ts';

export interface Reply {
	readonly answers: Readonly<Record<string, Answer<unknown>>>;
	readonly tokens?: number;
}

export interface Provider {
	readonly name: string;
	readonly answer: (
		context: readonly Part[],
		questions: Readonly<Record<string, Question>>
	) => Promise<Reply>;
}
