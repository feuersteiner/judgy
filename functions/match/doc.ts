import type { Doc } from '../../types.ts';

export default {
	name: 'match',
	signature: 'match(a, b, as?)',
	summary:
		'Rates two texts as same, related or different, where `as` defines same. Without `as` the model decides, and results drift. One request, one Score with three levels.',
	returns:
		"`{ value: 'same' | 'related' | 'different', probability: number }`, or the refusal. `related` is the honest middle (a reissue, a branch, a newer version): the pile a person reviews.",
	examples: [
		{
			code: "await judgy.match('Acme Inc., 12 Main St', 'ACME Incorporated, Main Street 12', 'the same company');",
			result: "{ value: 'same', probability: 0.96 }"
		},
		{
			code: "await judgy.match('Abbey Road (1969)', 'Abbey Road (2019 remaster)', 'the same album');",
			result: "{ value: 'related', probability: 0.81 }"
		}
	]
} satisfies Doc;
