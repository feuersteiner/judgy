export interface CustomConfig {
	readonly url: string;
	readonly model: string;
	readonly key?: string;
	readonly headers?: Readonly<Record<string, string>>;
	readonly format: 'systemone' | 'luna';
}
