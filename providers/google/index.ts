import { JudgyError } from '../../errors.ts';
import type { InputContext } from '../../questions/types.ts';
import { imageFormat } from '../image.ts';
import { answers } from '../jev/answers.ts';
import { questions } from '../jev/questions.ts';
import { provider } from '../provider.ts';
import type { GeminiResponse } from './types.ts';

const input = (part: InputContext, index: number, context: readonly InputContext[]) =>
	part.type === 'text'
		? { type: 'text', text: context[index - 1]?.type === 'text' ? `\n\n${part.text}` : part.text }
		: { type: 'image', data: part.base64, mime_type: `image/${imageFormat(part.base64)}` };

export const google = (key: string, model: string) =>
	provider<GeminiResponse>(
		{
			name: 'google',
			url: 'https://generativelanguage.googleapis.com/v1beta/decisions',
			headers: { 'x-goog-api-key': key },
			limit: 1000
		},
		{
			request: (context, asked) => ({
				model,
				input: context.map(input),
				questions: questions(asked, '')
			}),
			response: (json, asked) => {
				const blocked = json.prompt_feedback?.block_reason;
				if (blocked) throw new JudgyError(`google blocked the input: ${blocked}.`);
				return { answers: answers(json.answers, asked), tokens: json.usage?.total_tokens };
			}
		}
	);
