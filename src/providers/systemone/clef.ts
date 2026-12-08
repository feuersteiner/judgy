import { InputContextTypeEnum } from '../../utils/context.ts';
import { QuestionKindEnum } from '../../questions/types.ts';
import { BaseSystemOneProvider } from './base.ts';
import type { InputContext } from '../../utils/context.ts';
import type { Question } from '../../questions/types.ts';
import type { ProviderResponse } from '../base.ts';
import type { SystemOneQuestion, SystemOneResponse } from './types.ts';

interface ClefRequest {
	readonly model: string;
	readonly state: string | readonly string[];
	readonly questions: Readonly<Record<string, SystemOneQuestion>>;
	readonly images?: readonly string[];
}

interface ClefResponse {
	readonly result: SystemOneResponse;
}

export class ClefProvider extends BaseSystemOneProvider<ClefRequest, ClefResponse> {
	readonly name = 'clef';
	override readonly allowedQuestions = [
		QuestionKindEnum.Bool,
		QuestionKindEnum.Choice,
		QuestionKindEnum.Score
	];
	protected override readonly questionLimit = 64;

	constructor(key: string, model: string, accountId: string) {
		super({
			url: `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/cloudflare/${model}`,
			model,
			key
		});
	}

	protected readonly createRequest = (
		context: readonly InputContext[],
		questions: Readonly<Record<string, Question>>
	): ClefRequest => {
		const texts = context.flatMap((part) =>
			part.type === InputContextTypeEnum.Text ? [part.value] : []
		);
		const images = context.flatMap((part) =>
			part.type === InputContextTypeEnum.Image
				? [`data:image/${this.guessImageFormat(part.value)};base64,${part.value}`]
				: []
		);
		return {
			model: this.model,
			state: this.createState(texts),
			questions: this.createSystemOneQuestions(questions),
			...(images.length > 0 && { images })
		};
	};

	protected readonly readResponse = (
		response: ClefResponse,
		questions: Readonly<Record<string, Question>>
	): ProviderResponse => this.readSystemOneResponse(response.result, questions);
}
