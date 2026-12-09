export interface JudgyParams {
	readonly yes: number;
	readonly no: number;
	readonly log: (entry: unknown) => void;
}

export const DEFAULT_PARAMS: JudgyParams = { yes: 0.7, no: 0.3, log: () => {} };
export const DEFAULT_RETRIES = 2;
