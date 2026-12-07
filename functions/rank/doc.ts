import type { Doc } from '../../types.ts';

export default [
	{
		name: 'rank',
		signature: 'rank(items, criterion)',
		summary: 'Scores each item against the criterion, one parallel request per item, then sorts.',
		returns: 'A list of pairs `[key, text]`: all the items, best first, refused ones last.',
		examples: [
			{
				code: "await judgy.rank(tickets, 'Needs an answer today.');",
				result: "[['t3', 'Site is down!'], ['t1', 'The mug arrived cracked.'], ['t2', 'Love it!']]"
			}
		]
	},
	{
		name: 'rank',
		signature: 'rank(text, options)',
		summary: 'Ranks options against one text in one Choice, sorted by probability.',
		returns:
			'`string[]`: all the option names, most fitting first. A refusal rejects with a `JudgyError`.',
		examples: [
			{
				code: "await judgy.rank('The mug arrived cracked.', { billing: 'About a charge.', damage: 'It arrived broken.', delay: 'It arrived late.' });",
				result: "['damage', 'delay', 'billing']"
			}
		]
	}
] satisfies [Doc, Doc];
