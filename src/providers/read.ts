import { JudgyError } from '../errors.ts';
import type { Json } from './types.ts';

export const isObject = (value: unknown): value is Json =>
	typeof value === 'object' && value !== null && !Array.isArray(value);

export const object = (value: unknown, label: string): Json => {
	if (!isObject(value)) throw new JudgyError(`Expected ${label} to be an object.`);
	return value;
};

export const list = (value: unknown, label: string): readonly unknown[] => {
	if (!Array.isArray(value)) throw new JudgyError(`Expected ${label} to be an array.`);
	return value;
};

export const finite = (value: unknown, label: string): number => {
	if (typeof value !== 'number' || !Number.isFinite(value))
		throw new JudgyError(`Expected ${label} to be a number.`);
	return value;
};

export const probability = (value: unknown, label: string): number => {
	const number = finite(value, label);
	if (number < 0 || number > 1) throw new JudgyError(`Expected ${label} to be between 0 and 1.`);
	return number;
};

/** A score is a level index from 0 to the top level, possibly between two levels. */
export const scoreValue = (value: unknown, levels: number): number => {
	const score = finite(value, 'score');
	if (score < 0 || score > levels - 1)
		throw new JudgyError(`Expected the score to be between 0 and ${levels - 1}, got ${score}.`);
	return score;
};

/**
 * Probabilities must sum to 1. Providers round each one, often to two decimals,
 * so every value may be off by half a percent on top of a small base tolerance.
 */
export const distribution = <T extends readonly number[]>(values: T): T => {
	const total = values.reduce((sum, value) => sum + value, 0);
	if (Math.abs(total - 1) > 0.01 + values.length * 0.005)
		throw new JudgyError(`Expected the probabilities to sum to 1, got ${total}.`);
	return values;
};

/** The chosen option, checked against the options the question offered. */
export const option = (value: unknown, options: readonly string[]): string => {
	if (typeof value !== 'string' || !options.includes(value))
		throw new JudgyError(`The provider chose ${JSON.stringify(value)}, which is not an option.`);
	return value;
};

/** A readable message from a provider error body, whatever its shape. */
export const errorMessage = (body: unknown): string | undefined => {
	if (typeof body === 'string') return body.slice(0, 500) || undefined;
	if (!isObject(body)) return undefined;
	const { error, detail, errors } = body;
	if (isObject(error) && typeof error.message === 'string') return error.message; // OpenAI, Gemini
	if (typeof detail === 'string') return detail; // TypeSafe 400
	if (isObject(detail) && typeof detail.message === 'string') return detail.message; // TypeSafe 401
	if (detail !== undefined) return JSON.stringify(detail); // TypeSafe 422
	if (Array.isArray(errors) && errors.length > 0) return JSON.stringify(errors); // Cloudflare
	return undefined;
};
