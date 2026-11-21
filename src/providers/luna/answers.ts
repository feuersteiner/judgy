import { settle } from '../../answer/index.ts';
import { JudgyError } from '../../errors.ts';
import { distribution, isObject, list, object, option, probability, scoreValue } from '../read.ts';
import type { Answer } from '../../answer/types.ts';
import type { AnyQuestion } from '../../question/types.ts';
import type { Json } from '../types.ts';

/** Finds the probability OpenAI gave one value, from a `[{ value, probability }]` list. */
const probabilityOf = (raw: Json, value: string | number | boolean): number => {
	const entry = list(raw.probabilities, 'probabilities').find(
		(item) => isObject(item) && item.value === value
	);
	return probability(isObject(entry) ? entry.probability : undefined, JSON.stringify(value));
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

/** Answers come back in question order. A refusal fails only its own question. */
export const lunaAnswers = (body: unknown, questions: readonly AnyQuestion[]) => {
	const answers = list(object(body, 'the response').answers, 'answers');
	return settle(questions, (question, index) => {
		const raw = object(answers[index], `the answer to "${question.id}"`);
		if (raw.name !== question.id)
			throw new JudgyError(`Expected the answer to "${question.id}" at position ${index}.`);
		if (raw.type === 'refusal') throw new JudgyError(`luna declined to answer "${question.id}".`);
		return read(question, raw);
	});
};
