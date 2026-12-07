import type { Doc } from '../../types.ts';

export default {
	name: 'filter',
	signature: 'filter(items, predicate)',
	summary: 'Keeps the items where the predicate is `yes`.',
	returns: 'A dict `{ key: text }`: the kept items under their keys.',
	examples: [
		{
			code: "await judgy.filter(tickets, 'The customer is unhappy.');",
			result: "{ t1: 'The mug arrived cracked.', t3: 'Site is down!' }"
		}
	]
} satisfies Doc;
