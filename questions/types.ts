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
