import { mimeType } from '../context/image.ts';
import { JudgyError } from '../errors.ts';
import { isObject, object } from './read.ts';
import { Provider } from './provider.ts';
import { systemOneAnswers } from './jev/answers.ts';
import { systemOneQuestions } from './jev/questions.ts';
import type { Answer } from '../answer/types.ts';
import type { Context } from '../context/types.ts';
import type { AnyQuestion } from '../question/types.ts';
import type { ProviderRequest } from './types.ts';

/** Gemini joins adjacent text blocks with no separator, so later ones start on a new paragraph. */
const input = ({ parts }: Context): unknown => {
	const [only] = parts;
	if (parts.length === 1 && only?.type === 'text') return only.text;
	return parts.map((part, index) =>
		part.type === 'text'
			? { type: 'text', text: parts[index - 1]?.type === 'text' ? `\n\n${part.text}` : part.text }
			: { type: 'image', data: part.base64, mime_type: mimeType(part) }
	);
};

/** Google decisions, on the Gemini Decisions API: https://ai.google.dev/gemini-api/docs/decisions */
export class GoogleProvider extends Provider {
	override readonly name = 'google';
	override readonly maxQuestions = 1000;

	protected override buildRequest(
		context: Context,
		questions: readonly AnyQuestion[]
	): ProviderRequest {
		return {
			url: 'https://generativelanguage.googleapis.com/v1beta/decisions',
			headers: { 'x-goog-api-key': this.key },
			body: {
				model: this.model,
				input: input(context),
				questions: systemOneQuestions(questions, 'google')
			}
		};
	}

	/** A request blocked by safety filters can come back as a 200 with `prompt_feedback`. */
	protected override parseAnswers(
		body: unknown,
		questions: readonly AnyQuestion[]
	): Record<string, Answer> {
		const response = object(body, 'the response');
		const feedback = response.prompt_feedback;
		if (isObject(feedback) && feedback.block_reason) {
			const reason = feedback.block_reason_message ?? feedback.block_reason;
			throw new JudgyError(`google blocked the request: ${String(reason)}`);
		}
		return systemOneAnswers(response.answers, questions);
	}
}
