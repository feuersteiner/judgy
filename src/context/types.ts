export type ImageFormat = 'png' | 'jpeg';

export interface TextPart {
	readonly type: 'text';
	readonly text: string;
}

export interface ImagePart {
	readonly type: 'image';
	readonly base64: string;
	readonly format: ImageFormat;
}

export type ContextPart = TextPart | ImagePart;

/** What the model judges: text and images, in the order they were added. */
export interface Context {
	readonly parts: readonly ContextPart[];
}

/** A provider's documented image limits. Sizes are decoded bytes. */
export interface ImageLimits {
	readonly count?: number;
	readonly bytes?: number;
	readonly totalBytes?: number;
}

/** Returned by `context()`. It is itself a `Context`, so it goes straight into `run`. */
export interface ContextBuilder extends Context {
	text(text: string): ContextBuilder;
	/** A base64 string holding a PNG or JPEG. The format is read from the data. */
	image(base64: string): ContextBuilder;
}
