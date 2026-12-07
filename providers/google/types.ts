import type { SystemOneAnswer } from '../jev/types.ts';

export interface GeminiResponse {
	readonly answers: Readonly<Record<string, SystemOneAnswer>>;
	readonly usage?: { readonly total_tokens?: number };
	readonly prompt_feedback?: { readonly block_reason?: string };
}
