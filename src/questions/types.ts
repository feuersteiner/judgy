export enum QuestionKindEnum {
	Bool = 'bool',
	Choice = 'choice',
	Score = 'score',
	Box = 'box'
}

interface BaseQuestion {
	readonly kind: QuestionKindEnum;
	readonly prompt: string;
}

export interface BoolQuestion extends BaseQuestion {
	readonly kind: QuestionKindEnum.Bool;
}

export interface ChoiceQuestion extends BaseQuestion {
	readonly kind: QuestionKindEnum.Choice;
	readonly options: Readonly<Record<string, string>>;
}

export interface ScoreQuestion extends BaseQuestion {
	readonly kind: QuestionKindEnum.Score;
	readonly levels: Readonly<Record<string, string>>;
}

export interface BoxQuestion extends BaseQuestion {
	readonly kind: QuestionKindEnum.Box;
}

export type Question = BoolQuestion | ChoiceQuestion | ScoreQuestion | BoxQuestion;

interface BaseAnswer {
	readonly kind: QuestionKindEnum;
	readonly value: unknown;
	readonly probability: number;
}

export interface BoolAnswer extends BaseAnswer {
	readonly kind: QuestionKindEnum.Bool;
	readonly value: boolean;
}

export interface ChoiceAnswer extends BaseAnswer {
	readonly kind: QuestionKindEnum.Choice;
	readonly value: string;
	readonly probabilities: Readonly<Record<string, number>>;
}

export interface ScoreAnswer extends BaseAnswer {
	readonly kind: QuestionKindEnum.Score;
	readonly value: number;
}

export interface BoxAnswer extends BaseAnswer {
	readonly kind: QuestionKindEnum.Box;
	readonly value: {
		readonly top: number;
		readonly bottom: number;
		readonly left: number;
		readonly right: number;
	};
}

export type Answer = BoolAnswer | ChoiceAnswer | ScoreAnswer | BoxAnswer;

export interface Refusal {
	readonly refused: string;
}
