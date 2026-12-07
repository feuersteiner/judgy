import type { Doc } from '../../types.ts';

export default {
	name: 'map',
	signature: 'map(items, question)',
	summary: 'Asks one question about each item. One request per item, in parallel.',
	returns:
		'A dict `{ key: Answer }`, where an answer is `{ value, probability }` or a refusal, `{ refused: reason }`.',
	examples: [
		{
			code: "await judgy.map(tickets, bool('Is the customer unhappy?'));",
			result:
				'{ t1: { value: true, probability: 0.98 }, t2: { value: false, probability: 0.02 }, t3: { value: true, probability: 0.95 } }'
		},
		{
			code: "await judgy.map(tickets, choice('What is it about?', { damage: '', outage: '', praise: '' }));",
			result: "{ t1: { value: 'damage', probability: 0.95 }, t2: { … }, t3: { … } }"
		}
	]
} satisfies Doc;
