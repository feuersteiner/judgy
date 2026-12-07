import { expect, test } from 'bun:test';
import { Judgy, JudgyError } from '../index.ts';
import type { Provider } from '../index.ts';

const provider: Provider = { name: 'fake', answer: async () => ({ answers: {} }) };

test('accepts a plain-object provider', () => {
	expect(new Judgy(provider, { yes: 0.8, no: 0.2 })).toBeInstanceOf(Judgy);
});

test('rejects thresholds where no is not below yes', () => {
	expect(() => new Judgy(provider, { yes: 0.5, no: 0.5 })).toThrow(JudgyError);
	expect(() => new Judgy(provider, { yes: 0.2 })).toThrow(JudgyError);
});
