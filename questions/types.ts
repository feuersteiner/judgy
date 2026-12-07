export interface TextInputContext {
	readonly type: 'text';
	readonly text: string;
}

export interface ImageInputContext {
	readonly type: 'image';
	readonly base64: string;
}

export type InputContext = TextInputContext | ImageInputContext;

export interface BoolQuestion {
	readonly kind: 'bool';
	readonly prompt: string;
}

export interface ChoiceQuestion<Option extends string = string> {
	readonly kind: 'choice';
	readonly prompt: string;
	readonly options: Readonly<Record<Option, string>>;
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

export interface Answer<Value> {
	readonly value: Value;
	readonly probability: number;
}

export interface ChoiceAnswer<Option extends string = string> extends Answer<Option> {
	readonly probabilities: Readonly<Record<Option, number>>;
}

export interface Refusal {
	readonly refused: string;
}

export interface Box {
	readonly top: number;
	readonly bottom: number;
	readonly left: number;
	readonly right: number;
}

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
		options: Readonly<Record<O, string>>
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
