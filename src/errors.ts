import type { JudgyErrorOptions } from './types.ts';

/** The one error type judgy throws or returns inside a failed answer. */
export class JudgyError extends Error {
	/** HTTP status of the provider response, when the failure came from one. */
	readonly status?: number;

	constructor(message: string, options?: JudgyErrorOptions) {
		super(message, { cause: options?.cause });
		this.name = 'JudgyError';
		this.status = options?.status;
	}
}
