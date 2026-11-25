import { JudgyError } from '../errors.ts';
import type { BoolCriteria } from './types.ts';

const fail = (message: string): never => {
	throw new JudgyError(message);
};

export const checkText = (value: unknown, label: string): string =>
	typeof value === 'string' && value.trim().length > 0
		? value
		: fail(`${label} must be a non-empty string.`);

const checkCount = (items: readonly unknown[], min: number, max: number, label: string): void => {
	if (items.length < min || items.length > max)
		fail(`${label} needs ${min} to ${max} entries, got ${items.length}.`);
};

/** Option names follow the strictest provider rule (Gemini) so a question works on every provider. */
const checkOption = (value: unknown): string => {
	const option = checkText(value, 'Each choice option');
	if (option !== option.trim() || option.length > 128)
		fail(`Choice option "${option}" must have no surrounding spaces and at most 128 characters.`);
	return option;
};

// Array.from visits every position, including holes that map() would skip.
export const checkOptions = (options: readonly unknown[]): string[] => {
	checkCount(options, 2, 255, 'A choice question');
	const checked = Array.from(options, checkOption);
	if (new Set(checked).size !== checked.length) fail('Choice options must be unique.');
	return checked;
};

export const checkLevels = (levels: readonly unknown[]): string[] => {
	if (!Array.isArray(levels)) fail('A score question needs an array of levels.');
	checkCount(levels, 2, 10, 'A score question');
	return Array.from(levels, (level) => checkText(level, 'Each score level'));
};

/** Descriptions are optional, but when given they must be strings. */
export const checkDescriptions = <T extends object>(criteria: T, label: string): T => {
	for (const [key, description] of Object.entries(criteria))
		if (description !== undefined && typeof description !== 'string')
			fail(`${label} for "${key}" must be a string.`);
	return criteria;
};

export const checkBoolCriteria = (criteria: BoolCriteria): BoolCriteria => {
	const { true: yes, false: no } = checkDescriptions(criteria, 'The bool description');
	return Object.freeze({
		...(yes !== undefined && { true: yes }),
		...(no !== undefined && { false: no })
	});
};
