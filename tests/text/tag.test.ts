import { expect, test } from 'bun:test';
import { Judgy } from '../../index.ts';
import { answering } from '../fake.ts';

const text = 'The mug arrived cracked and a week late.';
const tags = {
	damage: 'The item arrived broken.',
	delay: 'The item arrived late.',
	billing: 'About a charge or a refund.'
};

const applies = (...chances: number[]) =>
	answering((_, at) => ({ value: chances[at]! >= 0.5, probability: chances[at]! }));

test('names the tags that apply, in the order given, in one request', async () => {
	const provider = applies(0.9, 0.95, 0.03);
	expect(await new Judgy(provider).tag(text, tags)).toEqual(['damage', 'delay']);
	expect(provider.answer).toHaveBeenCalledTimes(1);
});

test('is empty when no tag applies or all are refused, and sends nothing without tags', async () => {
	const provider = applies(0.1, 0.2, 0.05);
	const judgy = new Judgy(provider);
	expect(await judgy.tag(text, tags)).toEqual([]);
	expect(await new Judgy(answering(() => ({ refused: 'safety' }))).tag(text, tags)).toEqual([]);
	expect(await judgy.tag(text, {})).toEqual([]);
	expect(provider.answer).toHaveBeenCalledTimes(1);
});
