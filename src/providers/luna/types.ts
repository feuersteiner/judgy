export interface LunaTextPart {
	readonly type: 'input_text';
	readonly text: string;
}

export interface LunaImagePart {
	readonly type: 'input_image';
	readonly image_url: string;
}

export interface LunaMessage {
	readonly role: 'user';
	readonly content: readonly (LunaTextPart | LunaImagePart)[];
}

export interface LunaChoice {
	readonly value: string;
	readonly description?: string;
}

export interface LunaLevel {
	readonly label: string;
}

export interface LunaQuestion {
	readonly type: string;
	readonly name: string;
	readonly instructions: string;
	readonly choices?: readonly LunaChoice[];
	readonly levels?: readonly LunaLevel[];
}

export interface LunaRequest {
	readonly model: string;
	readonly input: readonly LunaMessage[];
	readonly questions: readonly LunaQuestion[];
}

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

export interface LunaUsage {
	readonly input_tokens: number;
}

export interface LunaResponse {
	readonly answers: readonly LunaAnswer[];
	readonly usage?: LunaUsage;
}
