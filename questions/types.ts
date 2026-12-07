export interface TextPart {
	readonly type: 'text';
	readonly text: string;
}

export interface ImagePart {
	readonly type: 'image';
	readonly base64: string;
}

export type Part = TextPart | ImagePart;

export interface BoolQuestion {
	readonly kind: 'bool';
	readonly prompt: string;
}

export interface ChoiceQuestion<O extends string = string> {
	readonly kind: 'choice';
	readonly prompt: string;
	readonly options: readonly O[];
}

export interface ScoreQuestion {
	readonly kind: 'score';
	readonly prompt: string;
	readonly levels: readonly string[];
}

export interface BoxQuestion {
	readonly kind: 'box';
	readonly prompt: string;
}

export type Question = BoolQuestion | ChoiceQuestion | ScoreQuestion | BoxQuestion;

export interface Answer<T> {
	readonly value: T;
	readonly probability: number;
}

export interface ChoiceAnswer<O extends string = string> extends Answer<O> {
	readonly probabilities: Readonly<Record<O, number>>;
}

export interface Box {
	readonly top: number;
	readonly bottom: number;
	readonly left: number;
	readonly right: number;
}

export type AnswerOf<Q extends Question> =
	Q extends ChoiceQuestion<infer O extends string>
		? ChoiceAnswer<O>
		: Q extends BoolQuestion
			? Answer<boolean>
			: Q extends ScoreQuestion
				? Answer<number>
				: Answer<Box>;

export interface Chain<A> {
	/** Adds a text part to the context. */
	readonly text: (text: string) => Chain<A>;
	/** Adds a base64 image part to the context. */
	readonly image: (base64: string) => Chain<A>;
	/** Asks a yes/no question, answered under `key`. */
	readonly bool: <K extends string>(
		key: K,
		prompt: string
	) => Chain<A & Record<K, Answer<boolean>>>;
	/** Asks for one of the options, answered under `key`. */
	readonly choice: <K extends string, O extends string>(
		key: K,
		prompt: string,
		options: readonly O[]
	) => Chain<A & Record<K, ChoiceAnswer<O>>>;
	/** Asks for one of the levels, lowest first, answered under `key`. */
	readonly score: <K extends string>(
		key: K,
		prompt: string,
		levels: readonly string[]
	) => Chain<A & Record<K, Answer<number>>>;
	/** Asks where something is in the image, answered under `key`. */
	readonly box: <K extends string>(key: K, prompt: string) => Chain<A & Record<K, Answer<Box>>>;
	/** Sends every question in one request and resolves to the answers. */
	readonly run: () => Promise<A>;
}
