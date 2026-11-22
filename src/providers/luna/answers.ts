import { settle } from '../../answer/index.ts';
import { JudgyError } from '../../errors.ts';
import { distribution, isObject, list, object, option, probability, scoreValue } from '../read.ts';
import type { Answer } from '../../answer/types.ts';
import type { AnyQuestion } from '../../question/types.ts';
import type { Json } from '../types.ts';

/** The one item matching `match`, so a missing or repeated item fails instead of guessing. */
const only = (items: readonly Json[], match: (item: Json) => boolean, label: string): Json => {
	const found = items.filter(match);
	if (found.length !== 1) throw new JudgyError(`Expected one ${label}, got ${found.length}.`);
	return object(found[0], label);
};

/** The probability OpenAI gave one value, from a `[{ value, probability }]` list. */
const probabilityOf = (raw: Json, value: string | number | boolean): number => {
	const entries = list(raw.probabilities, 'probabilities').filter(isObject);
	const label = `probability for ${JSON.stringify(value)}`;
	return probability(only(entries, (entry) => entry.value === value, label).probability, label);
};

const expectType = (raw: Json, type: string): void => {
	if (raw.type !== type) throw new JudgyError(`Expected a ${type} answer.`);
};

const read = (question: AnyQuestion, raw: Json): Answer => {
	switch (question.kind) {
		case 'bool': {
			expectType(raw, question.criteria ? 'choice' : 'predicate');
			const yes = question.criteria
				? probabilityOf(raw, true)
				: probability(raw.probability, 'probability');
			if (question.criteria) distribution([yes, probabilityOf(raw, false)]);
			return { ok: true, value: yes >= 0.5, probability: yes, raw };
		}
		case 'choice': {
			expectType(raw, 'choice');
			const probabilities = Object.fromEntries(
				question.options.map((name) => [name, probabilityOf(raw, name)])
			);
			distribution(Object.values(probabilities));
			const value = option(raw.choice, question.options);
			const confidence = probability(raw.confidence, 'confidence');
			return { ok: true, value, confidence, probabilities, raw };
		}
		case 'score':
			expectType(raw, 'score');
			return {
				ok: true,
				value: scoreValue(raw.score, question.levels.length),
				confidence: probability(raw.confidence, 'confidence'),
				probabilities: distribution(question.levels.map((_, level) => probabilityOf(raw, level))),
				raw
			};
	}
};

/**
 * Answers are matched by the name they echo, so one missing answer can't shift the others.
 * A refusal fails only its own question.
 */
export const lunaAnswers = (body: unknown, questions: readonly AnyQuestion[]) => {
	const answers = list(object(body, 'the response').answers, 'answers').filter(isObject);
	return settle(questions, (question) => {
		const raw = only(
			answers,
			(answer) => answer.name === question.id,
			`answer to "${question.id}"`
		);
		if (raw.type === 'refusal') throw new JudgyError(`luna declined to answer "${question.id}".`);
		return read(question, raw);
	});
};
