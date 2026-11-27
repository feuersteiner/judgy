import { dataUrl, fitImages } from '../context/image.ts';
import { JudgyError } from '../errors.ts';
import { errorMessage, object } from './read.ts';
import { Provider } from './provider.ts';
import { systemOneAnswers } from './jev/answers.ts';
import { systemOneQuestions } from './jev/questions.ts';
import type { Answer } from '../answer/types.ts';
import type { Context, ImagePart, TextPart } from '../context/types.ts';
import type { Fetch } from '../client/types.ts';
import type { AnyQuestion } from '../question/types.ts';
import type { ProviderRequest } from './types.ts';

const mebibyte = 1024 * 1024;

/** Workers AI takes at most four images per Clef request, 4 MiB each and 8 MiB in all. */
const imageLimits = { count: 4, bytes: 4 * mebibyte, totalBytes: 8 * mebibyte };

/**
 * Clef, on Cloudflare Workers AI: https://developers.cloudflare.com/workers-ai/models/clef/
 *
 * Clef speaks the System One format inside Cloudflare's `{ result, success, errors }` envelope.
 * Images go in a separate `images` list, which the model sees before the text.
 */
export class ClefProvider extends Provider {
	override readonly name = 'clef';
	override readonly maxQuestions = 64;

	/** Cloudflare account id, part of the request URL. */
	protected readonly accountId: string;

	constructor(key: string, model: string, accountId: string, fetch: Fetch) {
		super(key, model, fetch);
		this.accountId = accountId;
	}

	protected override buildRequest(
		context: Context,
		questions: readonly AnyQuestion[]
	): ProviderRequest {
		const { parts } = fitImages(context, imageLimits, this.name);
		const texts = parts.filter((part): part is TextPart => part.type === 'text');
		const images = parts.filter((part): part is ImagePart => part.type === 'image');
		const account = encodeURIComponent(this.accountId);
		return {
			url: `https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/@cf/cloudflare/${encodeURIComponent(this.model)}`,
			headers: { Authorization: `Bearer ${this.key}` },
			body: {
				model: this.model,
				state: texts.length === 1 ? texts[0]?.text : texts.map((part) => part.text),
				questions: systemOneQuestions(questions, 'typesafe'),
				...(images.length > 0 && { images: images.map(dataUrl) })
			}
		};
	}

	protected override parseAnswers(
		body: unknown,
		questions: readonly AnyQuestion[]
	): Record<string, Answer> {
		const envelope = object(body, 'the response');
		if (envelope.success === false)
			throw new JudgyError(`clef failed: ${errorMessage(envelope) ?? 'no reason given'}.`);
		return systemOneAnswers(object(envelope.result, 'result').answers, questions);
	}
}
