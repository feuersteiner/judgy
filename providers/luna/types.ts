export interface LunaProbability {
	readonly value: string | number | boolean;
	readonly probability: number;
}

export interface LunaAnswer {
	readonly type: string;
	readonly name: string;
	readonly probability: number;
	readonly probabilities: readonly LunaProbability[];
}

export interface LunaResponse {
	readonly answers: readonly LunaAnswer[];
	readonly usage?: { readonly input_tokens: number };
}
