import { expect, test } from 'bun:test';
import { Judgy } from '../../index.ts';
import { answering } from '../fake.ts';

const level = (value: number, probability: number) => answering(() => ({ value, probability }));

test('says two texts are the same', async () => {
	const judgy = new Judgy(level(2, 0.96));
	expect(
		await judgy.match(
			'Acme Inc., 12 Main St',
			'ACME Incorporated, Main Street 12',
			'the same company'
		)
	).toEqual({ value: 'same', probability: 0.96 });
});

test('says two texts are related', async () => {
	const judgy = new Judgy(level(1, 0.81));
	expect(
		await judgy.match('Abbey Road (1969)', 'Abbey Road (2019 remaster)', 'the same album')
	).toEqual({ value: 'related', probability: 0.81 });
});

test('hands a refusal back as is', async () => {
	const judgy = new Judgy(answering(() => ({ refused: 'safety' })));
	expect(await judgy.match('Acme Inc.', 'ACME Incorporated')).toEqual({ refused: 'safety' });
});
