import type { Doc } from '../../types.ts';

export default {
	name: 'tag',
	signature: 'tag(text, tags)',
	summary:
		'Says which tags apply, one yes/no per tag, all in one request. Several or none can apply.',
	returns: '`string[]`: the names of the tags that are `yes`, in the order given.',
	examples: [
		{
			code: "await judgy.tag('The mug arrived cracked and a week late.', { damage: 'The item arrived broken.', delay: 'The item arrived late.', billing: 'About a charge or a refund.' });",
			result: "['damage', 'delay']"
		}
	]
} satisfies Doc;
