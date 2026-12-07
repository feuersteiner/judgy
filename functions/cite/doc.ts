import type { Doc } from '../../types.ts';

export default {
	name: 'cite',
	signature: 'cite(text, statement, { against, by }?)',
	summary: 'Finds the exact passage that proves the statement.',
	returns:
		'`{ text, start, end, line, probability }`, or `undefined` when nothing proves it. `text` is always `source.slice(start, end)`; `line` is 1-based.',
	examples: [
		{
			code: "await judgy.cite(email, 'The text promises a result.');",
			result:
				"{ text: 'Guaranteed to double your conversions in 30 days.', start: 212, end: 261, line: 4, probability: 0.93 }"
		},
		{ code: "await judgy.cite(email, 'The text mentions a refund.');", result: 'undefined' },
		{
			code: "await judgy.cite(email, 'The text promises no result.', { against: true });",
			result: 'the passage that breaks the statement (what a linter needs)'
		},
		{
			code: "await judgy.cite(email, 'The text promises a result.', { by: 'chunk' });",
			result: "the same search on sentence chunks; without `by`, judgy picks 'line' or 'chunk'"
		}
	]
} satisfies Doc;
