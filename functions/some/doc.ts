import type { Doc } from '../../types.ts';

export default {
	name: 'some',
	signature: 'some(items, predicate)',
	summary: 'Tells whether the predicate is `yes` for at least one item.',
	returns: '`boolean`: true when the predicate is `yes` for at least one item.',
	examples: [{ code: "await judgy.some(tickets, 'The customer is unhappy.');", result: 'true' }]
} satisfies Doc;
