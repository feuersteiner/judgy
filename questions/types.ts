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

export interface Chain<Answers> {
	/** Adds a text part to the context. */
	readonly text: (text: string) => Chain<Answers>;
	/** Adds a base64 image part to the context. */
	readonly image: (base64: string) => Chain<Answers>;
	/** Asks a yes/no question, answered under `key`. */
	readonly bool: <Key extends string>(
		key: Key,
		prompt: string
	) => Chain<Answers & Record<Key, Answer<boolean> | Refusal>>;
	/** Asks for one of the options, answered under `key`. */
	readonly choice: <Key extends string, Option extends string>(
		key: Key,
		prompt: string,
		options: Readonly<Record<Option, string>>
	) => Chain<Answers & Record<Key, ChoiceAnswer<Option> | Refusal>>;
	/** Asks for one of the levels, lowest first, answered under `key`. */
	readonly score: <Key extends string>(
		key: Key,
		prompt: string,
		levels: readonly string[]
	) => Chain<Answers & Record<Key, Answer<number> | Refusal>>;
	/** Asks where something is in the image, answered under `key`. */
	readonly box: <Key extends string>(
		key: Key,
		prompt: string
	) => Chain<Answers & Record<Key, Answer<Box> | Refusal>>;
	/** Sends every question in one request and resolves to the answers. */
	readonly run: () => Promise<Answers>;
}
