import { fitImages } from '../../context/image.ts';
import { object } from '../read.ts';
import { Provider } from '../provider.ts';
import { systemOneAnswers } from './answers.ts';
import { systemOneQuestions } from './questions.ts';
import type { Answer } from '../../answer/types.ts';
import type { Context } from '../../context/types.ts';
import type { AnyQuestion } from '../../question/types.ts';
import type { ProviderRequest } from '../types.ts';

/**
 * Jev, by TypeSafe, on the System One API: https://docs.typesafe.ai/api/system-one
 *
 * Images travel in `assets` under a fresh UUID each, and the state names them by that UUID
 * where they appear. Requests with images must opt in with the `TypeSafe-Danger-Zone-Images` header.
 */
export class JevProvider extends Provider {
	override readonly name = 'jev';

	protected override buildRequest(
		context: Context,
		questions: readonly AnyQuestion[]
	): ProviderRequest {
		const assets: Record<string, unknown> = {};
		// TypeSafe rejects images over 16 MiB, and with them the whole request.
		const { parts } = fitImages(context, { bytes: 16 * 1024 * 1024 }, this.name);
		const state = parts.map((part) => {
			if (part.type === 'text') return part.text;
			const reference = crypto.randomUUID();
			assets[reference] = { type: 'image', format: part.format, data_base64: part.base64 };
			return reference;
		});
		const hasImages = Object.keys(assets).length > 0;
		return {
			url: 'https://api.typesafe.ai/v1/systemone',
			headers: {
				Authorization: `Bearer ${this.key}`,
				...(hasImages && { 'TypeSafe-Danger-Zone-Images': 'true' })
			},
			body: {
				model: this.model,
				state: state.length === 1 ? state[0] : state,
				questions: systemOneQuestions(questions, 'typesafe'),
				...(hasImages && { assets })
			}
		};
	}

	protected override parseAnswers(
		body: unknown,
		questions: readonly AnyQuestion[]
	): Record<string, Answer> {
		return systemOneAnswers(object(body, 'the response').answers, questions);
	}
}
