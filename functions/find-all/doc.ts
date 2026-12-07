import type { Doc } from '../../types.ts';

export default {
	name: 'findAll',
	signature: 'findAll(items, description)',
	summary: 'Same single request as `find`, but keeps every item that fits.',
	returns: 'A list of pairs `[key, text]`, best first. Empty when none fits.',
	examples: [
		{
			code: "await judgy.findAll(tickets, 'Something went wrong for the customer.');",
			result: "[['t3', 'Site is down!'], ['t1', 'The mug arrived cracked.']]"
		}
	]
} satisfies Doc;
