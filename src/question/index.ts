import {
	checkBoolCriteria,
	checkDescriptions,
	checkLevels,
	checkOptions,
	checkText
} from './validate.ts';
import type {
	BoolCriteria,
	BoolQuestion,
	ChoiceQuestion,
	QuestionBuilder,
	QuestionKindBuilder,
	ScoreQuestion
} from './types.ts';

class QuestionKinds<Id extends string> implements QuestionKindBuilder<Id> {
	readonly #id: Id;
	readonly #prompt: string;

	constructor(id: Id, prompt: string) {
		this.#id = id;
		this.#prompt = prompt;
	}

	bool(criteria?: BoolCriteria): BoolQuestion<Id> {
		return Object.freeze({
			id: this.#id,
			prompt: this.#prompt,
			kind: 'bool',
			...(criteria !== undefined && { criteria: checkBoolCriteria(criteria) })
		});
	}

	choice<O extends string>(...options: O[]): ChoiceQuestion<Id, O>;
	choice<O extends string>(criteria: Readonly<Record<O, string>>): ChoiceQuestion<Id, O>;
	choice(...input: (string | Readonly<Record<string, string>>)[]): ChoiceQuestion<Id, string> {
		const [first] = input;
		const criteria =
			input.length === 1 && typeof first === 'object' && first !== null
				? checkDescriptions(first, 'The choice description')
				: undefined;
		const options = checkOptions(criteria ? Object.keys(criteria) : input);
		return Object.freeze({
			id: this.#id,
			prompt: this.#prompt,
			kind: 'choice',
			options: Object.freeze(options),
			...(criteria && { criteria: Object.freeze({ ...criteria }) })
		});
	}

	score(levels: readonly string[]): ScoreQuestion<Id> {
		return Object.freeze({
			id: this.#id,
			prompt: this.#prompt,
			kind: 'score',
			levels: Object.freeze(checkLevels(levels))
		});
	}
}

/** Starts a question: `question(id).ask(prompt)` followed by `.bool()`, `.choice()` or `.score()`. */
export const question = <Id extends string>(id: Id): QuestionBuilder<Id> => {
	checkText(id, 'A question id');
	return { ask: (prompt) => new QuestionKinds(id, checkText(prompt, 'A question prompt')) };
};
