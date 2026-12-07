import type { Doc } from '../../types.ts';

export default {
	name: 'find',
	signature: 'find(items, description)',
	summary: 'Picks the item that fits best, compared with the others in one request.',
	returns: 'A pair `[key, text]`, or `undefined` when none fits.',
	examples: [
		{
			code: "await judgy.find(tickets, 'A problem with the website.');",
			result: "['t3', 'Site is down!']"
		},
		{ code: "await judgy.find(tickets, 'A question about an invoice.');", result: 'undefined' }
	]
} satisfies Doc;
