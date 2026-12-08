import { QuestionKindEnum } from '../../questions/types.ts';
import type { BoxAnswer } from '../../questions/types.ts';

export const SYSTEM_ONE_TYPES: Readonly<Record<QuestionKindEnum, string>> = {
	[QuestionKindEnum.Bool]: 'noul',
	[QuestionKindEnum.Choice]: 'choice',
	[QuestionKindEnum.Score]: 'score',
	[QuestionKindEnum.Box]: 'box'
};

export interface SystemOneQuestion {
	readonly type: string;
	readonly instructions: string;
	readonly criteria?: Readonly<Record<string, string | null>> | readonly string[];
}

export interface SystemOneAsset {
	readonly type: 'image';
	readonly format: string;
	readonly data_base64: string;
}

export interface SystemOneRequest {
	readonly model: string;
	readonly state: string | readonly string[];
	readonly questions: Readonly<Record<string, SystemOneQuestion>>;
	readonly assets?: Readonly<Record<string, SystemOneAsset>>;
}

export interface SystemOneAnswer {
	readonly type: string;
	readonly noul: number;
	readonly probabilities: Readonly<Record<string, number>>;
	readonly box: BoxAnswer['value'];
	readonly confidence: number | null;
}

export interface SystemOneUsage {
	readonly input_tokens: number;
	readonly output_tokens: number;
}

export interface SystemOneResponse {
	readonly answers: Readonly<Record<string, SystemOneAnswer>>;
	readonly usage?: SystemOneUsage;
}
