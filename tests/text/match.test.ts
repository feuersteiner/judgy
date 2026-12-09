import { expect, test } from 'bun:test';
import { InputContextTypeEnum, Judgy, QuestionKindEnum } from '../../index.ts';
import { FakeProvider } from '../fake.ts';

const same = { kind: QuestionKindEnum.Score, value: 1, probability: 0.96 } as const;
const different = { kind: QuestionKindEnum.Score, value: 0, probability: 0.75 } as const;

test('match reads the same level as true and the different level as false with the probability flipped', async () => {
	const sameProvider = new FakeProvider(() => same);
	const differentProvider = new FakeProvider(() => different);
	const sameJudgy = new Judgy(sameProvider);
	const differentJudgy = new Judgy(differentProvider);

	const company = await sameJudgy.match(
		'Acme Inc., 12 Main St',
		'ACME Incorporated, Main Street 12',
		'the same company'
	);
	const album = await differentJudgy.match(
		'Abbey Road (1969)',
		'Let It Be (1970)',
		'the same album'
	);

	expect(company).toEqual({ value: true, probability: 0.96 });
	expect(album).toEqual({ value: false, probability: 0.25 });
	const sentContexts = sameProvider.requests.map(({ context }) => context);
	expect(sentContexts).toEqual([
		[
			{ type: InputContextTypeEnum.Text, value: 'Text A: Acme Inc., 12 Main St' },
			{ type: InputContextTypeEnum.Text, value: 'Text B: ACME Incorporated, Main Street 12' }
		]
	]);
});
