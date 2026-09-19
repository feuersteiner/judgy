import type { Answer, BoolAnswer, ChoiceAnswer, ScoreAnswer } from '../answer/types.ts';

/** Type-only key that links a question to the answer it resolves to. It never exists at runtime. */
export declare const answerType: unique symbol;

export interface Question<Id extends string, A extends Answer> {
	readonly id: Id;
	readonly prompt: string;
	readonly kind: 'choice' | 'bool' | 'score';
	readonly [answerType]?: A;
}

export interface BoolCriteria {
	readonly true?: string;
	readonly false?: string;
}

export interface ChoiceQuestion<Id extends string, O extends string> extends Question<
	Id,
	ChoiceAnswer<O>
> {
	readonly kind: 'choice';
	readonly options: readonly O[];
	readonly criteria?: Readonly<Partial<Record<O, string>>>;
}

export interface BoolQuestion<Id extends string> extends Question<Id, BoolAnswer> {
	readonly kind: 'bool';
	readonly criteria?: BoolCriteria;
}

export interface ScoreQuestion<Id extends string> extends Question<Id, ScoreAnswer> {
	readonly kind: 'score';
	readonly levels: readonly string[]; // lowest first
}

/** Any of the three question kinds, with ids and options left open. */
export type AnyQuestion =
	ChoiceQuestion<string, string> | BoolQuestion<string> | ScoreQuestion<string>;

/** Returned by `question(id)`. */
export interface QuestionBuilder<Id extends string> {
	ask(prompt: string): QuestionKindBuilder<Id>;
}

/** Returned by `.ask(prompt)`. Each method is terminal and returns an immutable question. */
export interface QuestionKindBuilder<Id extends string> {
	bool(criteria?: BoolCriteria): BoolQuestion<Id>;
	/** Bare option names. */
	choice<O extends string>(...options: O[]): ChoiceQuestion<Id, O>;
	/** Option names with a description each. */
	choice<O extends string>(criteria: Readonly<Record<O, string>>): ChoiceQuestion<Id, O>;
	/** Level descriptions, lowest first. */
	score(levels: readonly string[]): ScoreQuestion<Id>;
}
