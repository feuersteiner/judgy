import { expect, test } from 'bun:test';
import { context, JudgyError } from '../src/index.ts';
import { jpeg, png } from './providers/fake.ts';

test('keeps parts in order and reads the image format', () => {
	const ctx = context().text('Ticket.').image(png).image(jpeg);

	expect(ctx.parts).toEqual([
		{ type: 'text', text: 'Ticket.' },
		{ type: 'image', base64: png, format: 'png' },
		{ type: 'image', base64: jpeg, format: 'jpeg' }
	]);
});

test('is immutable', () => {
	const base = context().text('One.');
	const longer = base.text('Two.');

	expect(base.parts).toHaveLength(1);
	expect(longer.parts).toHaveLength(2);
	expect(Object.isFrozen(base.parts)).toBe(true);
});

test('rejects anything but PNG or JPEG data, and empty text', () => {
	expect(() => context().image('R0lGODlhAQABAAAAACw=')).toThrow(JudgyError);
	expect(() => context().image('data:image/png;base64,iVBORw0KGgo')).toThrow(JudgyError);
	expect(() => context().image('/9j/!!!!')).toThrow(JudgyError);
	expect(() => context().text('')).toThrow(JudgyError);
});
