import { JudgyError } from '../errors.ts';
import type { AnswerOf, AnswersOf } from '../answer/types.ts';
import type { Context } from '../context/types.ts';
import type { Provider } from '../providers/provider.ts';
import type { AnyQuestion } from '../question/types.ts';
import type { Judgy } from './types.ts';

const isList = (input: AnyQuestion | readonly AnyQuestion[]): input is readonly AnyQuestion[] =>
	Array.isArray(input);

/** Mistakes in the caller's code throw before any request is sent. */
const checkQuestions = (questions: readonly AnyQuestion[], provider: Provider): void => {
	if (questions.length === 0) throw new JudgyError('run() needs at least one question.');
	if (questions.length > provider.maxQuestions)
		throw new JudgyError(
			`${provider.name} takes at most ${provider.maxQuestions} questions per run, got ${questions.length}.`
		);
	const seen = new Set<string>();
	for (const { id } of questions) {
		if (seen.has(id))
			throw new JudgyError(`Question ids must be unique within a run; "${id}" appears twice.`);
		seen.add(id);
	}
};

export class JudgyClient implements Judgy {
	readonly #provider: Provider;

	constructor(provider: Provider) {
		this.#provider = provider;
	}

	run<Q extends AnyQuestion>(context: Context, question: Q): Promise<AnswerOf<Q>>;
	run<const Qs extends readonly AnyQuestion[]>(
		context: Context,
		questions: Qs
	): Promise<AnswersOf<Qs>>;
	async run(context: Context, input: AnyQuestion | readonly AnyQuestion[]): Promise<unknown> {
		// A copy, so reordering the caller's array mid-flight can't move answers between questions.
		const questions = isList(input) ? [...input] : [input];
		checkQuestions(questions, this.#provider);
		const answers = await this.#provider.run(context, questions);
		return isList(input) ? answers : answers[input.id];
	}
}
