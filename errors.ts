import type { JudgyErrorOptions } from './types.ts';

export class JudgyError extends Error {
	readonly status?: number;

	constructor(message: string, { status, cause }: JudgyErrorOptions = {}) {
		super(message, { cause });
		this.name = 'JudgyError';
		this.status = status;
	}
}
