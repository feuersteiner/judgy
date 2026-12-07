import type { Doc } from '../../types.ts';

export default [
	{
		name: 'rank',
		signature: 'rank(items, criterion)',
		summary: 'Scores each item against the criterion, one parallel request per item, then sorts.',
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
		summary: 'Ranks options against one text in one Choice, sorted by probability.',
		returns: '`string[]`: all the options, most fitting first.',
		examples: [
			{
				code: "await judgy.rank('The mug arrived cracked.', ['billing', 'damage', 'delay']);",
				result: "['damage', 'delay', 'billing']"
			}
		]
	}
] satisfies [Doc, Doc];
