import { imageFormat } from '../image.ts';
import type { Format } from '../types.ts';
import { answers } from './answers.ts';
import { questions } from './questions.ts';
import type { Asset, SystemOneReply } from './types.ts';

export const systemone = (model: string): Format<SystemOneReply> => ({
	request: (context, asked) => {
		const assets: Record<string, Asset> = {};
		const state = context.map((part) => {
			if (part.type === 'text') return part.text;
			const placeholder = crypto.randomUUID();
			assets[placeholder] = {
				type: 'image',
				format: imageFormat(part.base64),
				data_base64: part.base64
			};
			return placeholder;
		});
		const images = Object.keys(assets).length > 0;
		return {
			headers: images ? { 'TypeSafe-Danger-Zone-Images': 'true' } : undefined,
			body: {
				model,
				state: state.length === 1 ? state[0] : state,
				questions: questions(asked),
				...(images && { assets })
			}
		};
	},
	reply: (json, asked, name) => ({
		answers: answers(json.answers, asked, name),
		tokens: json.usage && json.usage.input_tokens + json.usage.output_tokens
	})
});
