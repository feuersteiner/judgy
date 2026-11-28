import type { JudgyError } from '../errors.ts';
import type {
	AnyQuestion,
	BoolQuestion,
	ChoiceQuestion,
	ScoreQuestion
} from '../question/types.ts';

export interface Ok<T> {
	readonly ok: true;
	readonly value: T;
	readonly raw: unknown; // the provider's answer, untouched
}

export interface Failed {
	readonly ok: false;
	readonly error: JudgyError;
}

export interface BoolOk extends Ok<boolean> {
	readonly probability: number; // probability of true
}

export interface ChoiceOk<O extends string> extends Ok<O> {
	readonly confidence: number;
	readonly probabilities: Readonly<Record<O, number>>;
}

export interface ScoreOk extends Ok<number> {
	readonly confidence: number;
	readonly probabilities: readonly number[]; // one per level
}

export type BoolAnswer = BoolOk | Failed;

export type ChoiceAnswer<O extends string> = ChoiceOk<O> | Failed;

export type ScoreAnswer = ScoreOk | Failed;

export type Answer = BoolAnswer | ChoiceAnswer<string> | ScoreAnswer;

/** The answer type a given question resolves to. */
export type AnswerOf<Q extends AnyQuestion> =
	Q extends ChoiceQuestion<string, infer O extends string>
		? ChoiceAnswer<O>
		: Q extends BoolQuestion<string>
			? BoolAnswer
			: Q extends ScoreQuestion<string>
				? ScoreAnswer
				: never;

/** Answers keyed by each question's id. */
export type AnswerRecord<Qs extends readonly AnyQuestion[]> = {
	readonly [Q in Qs[number] as Q['id']]: AnswerOf<Q>;
};

/**
 * Answers for several questions. A literal list or tuple fixes which ids come back.
 * Any other array may hold only some of its possible questions, so each key is optional.
 */
export type AnswersOf<Qs extends readonly AnyQuestion[]> = number extends Qs['length']
	? Partial<AnswerRecord<Qs>>
	: AnswerRecord<Qs>;
