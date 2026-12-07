/** The image formats a context accepts. */
export type ImageFormat = 'png' | 'jpeg';

/** A piece of text in the context. */
export interface TextPart {
	readonly type: 'text';
	readonly text: string;
}

/** An image in the context, as base64 without a `data:` prefix. */
export interface ImagePart {
	readonly type: 'image';
	readonly base64: string;
	readonly format: ImageFormat;
}

/** One part of the context the questions are asked about. */
export type Part = TextPart | ImagePart;

/** A yes/no question. */
export interface BoolQuestion {
	readonly kind: 'bool';
	readonly prompt: string;
}

/** Picks one of the options. */
export interface ChoiceQuestion {
	readonly kind: 'choice';
	readonly prompt: string;
	readonly options: readonly string[];
}

/** Picks one level on a scale. */
export interface ScoreQuestion {
	readonly kind: 'score';
	readonly prompt: string;
	/** The levels, lowest first. */
	readonly levels: readonly string[];
}

/** Where something is in an image of the context. */
export interface BoxQuestion {
	readonly kind: 'box';
	readonly prompt: string;
}

/** Any question a provider answers. */
export type Question = BoolQuestion | ChoiceQuestion | ScoreQuestion | BoxQuestion;

/** A provider's answer to a `BoolQuestion`, before judgy shapes it. */
export interface BoolRaw {
	readonly kind: 'bool';
	/** The probability of yes. */
	readonly probability: number;
}

/** A provider's answer to a `ChoiceQuestion`, before judgy shapes it. */
export interface ChoiceRaw {
	readonly kind: 'choice';
	/** One probability per option, keyed by the option. */
	readonly probabilities: Readonly<Record<string, number>>;
}

/** A provider's answer to a `ScoreQuestion`, before judgy shapes it. */
export interface ScoreRaw {
	readonly kind: 'score';
	/** The index of the chosen level in `levels`. */
	readonly value: number;
	/** One probability per level, in the order of `levels`. */
	readonly probabilities: readonly number[];
}

/** A region of an image, as its four edges. */
export interface Box {
	readonly top: number;
	readonly bottom: number;
	readonly left: number;
	readonly right: number;
}

/**
 * A provider's answer to a `BoxQuestion`, before judgy shapes it.
 * Provisional: step 2 sets it from the Jev reference.
 */
export interface BoxRaw {
	readonly kind: 'box';
	readonly box: Box;
	readonly probability: number;
}

/** What a provider returns for one question, before judgy shapes it. */
export type RawAnswer = BoolRaw | ChoiceRaw | ScoreRaw | BoxRaw;

/** The public answer shape: the value and how sure the model is of it. */
export interface Answer<T> {
	readonly value: T;
	readonly probability: number;
}
