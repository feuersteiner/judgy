import { imageFormat } from '../image.ts';
import { questions } from '../jev/questions.ts';
import { systemone } from '../jev/systemone.ts';
import { provider } from '../provider.ts';
import type { ClefReply } from './types.ts';

export const clef = (key: string, model: string, accountId: string) => {
	const { reply } = systemone(model);
	return provider<ClefReply>(
		{
			name: 'clef',
			url: `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/cloudflare/${model}`,
			headers: { Authorization: `Bearer ${key}` },
			limit: 64
		},
		{
			request: (context, asked) => {
				const texts = context.flatMap((part) => (part.type === 'text' ? [part.text] : []));
				const images = context.flatMap((part) =>
					part.type === 'image'
						? [`data:image/${imageFormat(part.base64)};base64,${part.base64}`]
						: []
				);
				return {
					body: {
						model,
						state: texts.length === 1 ? texts[0] : texts,
						questions: questions(asked),
						...(images.length > 0 && { images })
					}
				};
			},
			reply: (json, asked, name) => reply(json.result, asked, name)
		}
	);
};
