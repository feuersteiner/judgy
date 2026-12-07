import type { Provider } from '../providers/types.ts';

export interface LogEntry {
	readonly provider: string;
	readonly questions: number;
	readonly tokens?: number;
	readonly duration: number;
}

export interface Options {
	readonly yes?: number;
	readonly no?: number;
	readonly log?: (entry: LogEntry) => void;
}

export interface Client {
	readonly provider: Provider;
	readonly yes: number;
	readonly no: number;
	readonly log?: (entry: LogEntry) => void;
}
