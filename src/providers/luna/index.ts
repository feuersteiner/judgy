import { LunaDecisionsProvider } from './decisions.ts';

export { LunaDecisionsProvider };

export class LunaProvider extends LunaDecisionsProvider {
	override readonly name = 'luna';
	protected override readonly questionLimit = 400;

	constructor(key: string, model: string) {
		super({ url: 'https://api.openai.com/v1/decisions', model, key });
	}
}
