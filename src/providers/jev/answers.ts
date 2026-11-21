import { settle } from '../../answer/index.ts';
import { JudgyError } from '../../errors.ts';
import { distribution, object, option, probability, scoreValue } from '../read.ts';
import { wireKey, wireTypes } from './questions.ts';
import type { Answer } from '../../answer/types.ts';
import type { AnyQuestion } from '../../question/types.ts';
import type { Json } from '../types.ts';

const read = (question: AnyQuestion, raw: Json): Answer => {
	switch (question.kind) {
		case 'bool': {
			const yes = probability(raw.noul, 'noul');
			return { ok: true, value: yes >= 0.5, probability: yes, raw };
		}
		case 'choice': {
			const given = object(raw.probabilities, 'probabilities');
			const probabilities = Object.fromEntries(
				question.options.map((name) => [name, probability(given[name], name)])
			);
			distribution(Object.values(probabilities));
			return {
				ok: true,
				value: option(raw.choice, question.options),
				confidence: probability(raw.confidence, 'confidence'),
				probabilities,
				raw
			};
		}
		case 'score': {
			const given = object(raw.probabilities, 'probabilities');
			return {
				ok: true,
				value: scoreValue(raw.score, question.levels.length),
				confidence: probability(raw.confidence, 'confidence'),
				probabilities: distribution(
					question.levels.map((_, level) => probability(given[String(level)], `level ${level}`))
				),
				raw
			};
		}
	}
};

/** Reads a System One `answers` map, keyed as `systemOneQuestions` sent it. */
export const systemOneAnswers = (
	answers: unknown,
	questions: readonly AnyQuestion[]
): Record<string, Answer> => {
	const byKey = object(answers, 'answers');
	return settle(questions, (question, index) => {
		const raw = object(byKey[wireKey(index)], `the answer to "${question.id}"`);
		const type = wireTypes[question.kind];
		if (raw.type !== type) throw new JudgyError(`Expected a ${type} answer to "${question.id}".`);
		return read(question, raw);
	});
};
