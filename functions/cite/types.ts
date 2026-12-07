export interface Piece {
	readonly text: string;
	readonly start: number;
	readonly end: number;
	readonly line: number;
}

export interface Citation extends Piece {
	readonly probability: number;
}

export interface CiteOptions {
	readonly against?: boolean;
	readonly by?: 'line' | 'chunk';
}
