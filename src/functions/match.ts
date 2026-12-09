import type { Judgy } from '../index.ts';

export const match = async (
	judgy: Judgy,
	first: string,
	second: string,
	as = 'about the same thing',
	{
		firstLabel = 'Text A',
		secondLabel = 'Text B',
		prompt = `Are ${firstLabel} and ${secondLabel} ${as}?`
	}: { firstLabel?: string; secondLabel?: string; prompt?: string } = {}
) => {
	const { verdict } = await judgy
		.chain()
		.text(`${firstLabel}: ${first}`)
		.text(`${secondLabel}: ${second}`)
		.score('verdict', prompt, { different: '', same: '' })
		.run();
	if (!('value' in verdict)) return verdict;
	const value = verdict.value === 1;
	return { value, probability: value ? verdict.probability : 1 - verdict.probability };
};
