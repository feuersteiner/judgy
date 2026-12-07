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
