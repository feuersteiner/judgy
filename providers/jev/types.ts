import type { Box } from '../../questions/types.ts';

export interface SystemOneAnswer {
	readonly type: string;
	readonly noul: number;
	readonly probabilities: Readonly<Record<string, number>>;
	readonly box: Box;
	readonly confidence: number | null;
}

export interface Usage {
	readonly input_tokens: number;
	readonly output_tokens: number;
}

export interface SystemOneResponse {
	readonly answers: Readonly<Record<string, SystemOneAnswer>>;
	readonly usage?: Usage;
}

export interface Asset {
	readonly type: 'image';
	readonly format: string;
	readonly data_base64: string;
}
