/** The HTTP request a provider wants sent. `body` is serialised as JSON. */
export interface ProviderRequest {
	readonly url: string;
	readonly headers: Readonly<Record<string, string>>;
	readonly body: unknown;
}

/** A JSON object read from a provider response. */
export type Json = Readonly<Record<string, unknown>>;
