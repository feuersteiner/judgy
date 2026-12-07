import type { Answer, Part, Question } from '../questions/types.ts';

export type Questions = Readonly<Record<string, Question>>;

export interface Reply {
	readonly answers: Readonly<Record<string, Answer<unknown>>>;
	readonly tokens?: number;
}

export interface Provider {
	readonly name: string;
	readonly answer: (context: readonly Part[], questions: Questions) => Promise<Reply>;
}

export interface Format<J> {
	readonly request: (context: readonly Part[], questions: Questions) => unknown;
	readonly reply: (json: J, questions: Questions) => Reply;
}

export interface Endpoint {
	readonly name: string;
	readonly url: string;
	readonly headers: Readonly<Record<string, string>>;
	readonly limit?: number;
	readonly box?: boolean;
}
