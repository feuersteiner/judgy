import { JudgyError } from '../errors.ts';
import { imagePart } from './image.ts';
import type { ContextBuilder, ContextPart, TextPart } from './types.ts';

/** Immutable: every call returns a new builder with one more part. */
class ContextChain implements ContextBuilder {
	readonly parts: readonly ContextPart[];

	constructor(parts: readonly ContextPart[]) {
		this.parts = Object.freeze(parts);
		Object.freeze(this);
	}

	text(text: string): ContextBuilder {
		if (typeof text !== 'string' || text.length === 0)
			throw new JudgyError('context().text() needs a non-empty string.');
		const part: TextPart = Object.freeze({ type: 'text', text });
		return new ContextChain([...this.parts, part]);
	}

	image(base64: string): ContextBuilder {
		return new ContextChain([...this.parts, imagePart(base64)]);
	}
}

/** Starts a context: `context().text(...).image(...)`. */
export const context = (): ContextBuilder => new ContextChain([]);
