import { Provider } from '../provider.ts';
import { lunaAnswers } from './answers.ts';
import { lunaInput, lunaQuestion } from './questions.ts';
import type { Answer } from '../../answer/types.ts';
import type { Context } from '../../context/types.ts';
import type { AnyQuestion } from '../../question/types.ts';
import type { ProviderRequest } from '../types.ts';

/** GPT Luna decisions, on the OpenAI Decisions API: https://developers.openai.com/api/docs/guides/decisions */
export class LunaProvider extends Provider {
	override readonly name = 'luna';
	override readonly maxQuestions = 400;

	protected override buildRequest(
		context: Context,
		questions: readonly AnyQuestion[]
	): ProviderRequest {
		return {
			url: 'https://api.openai.com/v1/decisions',
			headers: { Authorization: `Bearer ${this.key}` },
			body: { model: this.model, input: lunaInput(context), questions: questions.map(lunaQuestion) }
		};
	}

	protected override parseAnswers(
		body: unknown,
		questions: readonly AnyQuestion[]
	): Record<string, Answer> {
		return lunaAnswers(body, questions);
	}
}
