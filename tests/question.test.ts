import { expect, test } from 'bun:test';
import { JudgyError, question } from '../src/index.ts';

const ask = () => question('q').ask('Prompt?');

test('builds the three kinds as frozen questions', () => {
	const bool = ask().bool();
	const choice = ask().choice('approve', 'reject');
	const described = ask().choice({ approve: 'Clear damage.', reject: 'No damage.' });
	const score = ask().score(['Low.', 'High.']);

	expect(bool).toEqual({ id: 'q', prompt: 'Prompt?', kind: 'bool' });
	expect(choice).toEqual({
		id: 'q',
		prompt: 'Prompt?',
		kind: 'choice',
		options: ['approve', 'reject']
	});
	expect(described.options).toEqual(['approve', 'reject']);
	expect(described.criteria).toEqual({ approve: 'Clear damage.', reject: 'No damage.' });
	expect(score.levels).toEqual(['Low.', 'High.']);
	expect([bool, choice, described, score].every(Object.isFrozen)).toBe(true);
});

test('keeps only the bool descriptions that were given', () => {
	expect(ask().bool({ true: 'Yes.' }).criteria).toEqual({ true: 'Yes.' });
});

test('enforces the README limits', () => {
	const many = Array.from({ length: 256 }, (_, index) => `option${index}`);

	expect(() => ask().choice('only')).toThrow(JudgyError);
	expect(() => ask().choice(...many)).toThrow('2 to 255');
	expect(() => ask().choice('same', 'same')).toThrow('unique');
	expect(() => ask().score(['Only.'])).toThrow(JudgyError);
	expect(() => ask().score(Array(11).fill('Level.'))).toThrow('2 to 10');
	expect(() => ask().choice(' approve', 'reject')).toThrow('surrounding spaces');
	expect(() => ask().choice('x'.repeat(129), 'reject')).toThrow('128 characters');
	expect(() => ask().score(new Array<string>(2))).toThrow(JudgyError);
	expect(() => question('').ask('Prompt?')).toThrow(JudgyError);
	expect(() => question('q').ask(' ')).toThrow(JudgyError);
});
