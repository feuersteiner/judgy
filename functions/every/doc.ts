import type { Doc } from '../../types.ts';

export default {
	name: 'every',
	signature: 'every(items, predicate)',
	summary: 'Tells whether the predicate is `yes` for all items.',
	returns: '`boolean`: true when the predicate is `yes` for all items.',
	examples: [{ code: "await judgy.every(tickets, 'The customer is unhappy.');", result: 'false' }]
} satisfies Doc;
