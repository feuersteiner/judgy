import type { Doc } from '../../types.ts';

export default [
	{
		name: 'rank',
		signature: 'rank(items, criterion)',
		summary:
			'Scores each item against the criterion, then sorts. One request per item, in parallel.',
		returns: 'A list of pairs `[key, text]`: all the items, best first.',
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
		summary: 'Ranks options against one text. One Choice, sorted by probability.',
		returns: '`string[]`: all the options, most fitting first.',
		examples: [
			{
				code: "await judgy.rank('The mug arrived cracked.', ['billing', 'damage', 'delay']);",
				result: "['damage', 'delay', 'billing']"
			}
		]
	}
] satisfies [Doc, Doc];
