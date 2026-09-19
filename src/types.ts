export interface JudgyErrorOptions {
	/** HTTP status of the provider response, when the failure came from one. */
	readonly status?: number;
	readonly cause?: unknown;
}
