import { QuestionKindEnum } from '../../questions/types.ts';
import { BaseSystemOneProvider } from './base.ts';
import type { InputContext } from '../../utils/context.ts';
import type { Question } from '../../questions/types.ts';
import type { ProviderResponse } from '../base.ts';
import type { SystemOneRequest, SystemOneResponse } from './types.ts';

export { ClefProvider } from './clef.ts';
export { GoogleProvider } from './google.ts';

export class SystemOneProvider extends BaseSystemOneProvider<SystemOneRequest, SystemOneResponse> {
	readonly name: string = 'custom';
	override readonly allowedQuestions = [
		QuestionKindEnum.Bool,
		QuestionKindEnum.Choice,
		QuestionKindEnum.Score
	];

	protected readonly createRequest = (
		context: readonly InputContext[],
		questions: Readonly<Record<string, Question>>
	): SystemOneRequest => this.createSystemOneRequest(context, questions);

	protected readonly readResponse = (
		response: SystemOneResponse,
		questions: Readonly<Record<string, Question>>
	): ProviderResponse => this.readSystemOneResponse(response, questions);
}

export class JevProvider extends SystemOneProvider {
	override readonly name = 'jev';
	override readonly allowedQuestions = [
		QuestionKindEnum.Bool,
		QuestionKindEnum.Choice,
		QuestionKindEnum.Score,
		QuestionKindEnum.Box
	];

	constructor(key: string, model: string) {
		super({
			url: 'https://api.typesafe.ai/v1/systemone',
			model,
			key,
			headers: { 'TypeSafe-Danger-Zone-Images': 'true' }
		});
	}
}
