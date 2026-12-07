import { JudgyError } from '../../errors.ts';
import type { Answer, Question } from '../../questions/types.ts';
import { pick } from '../pick.ts';
import type { Questions } from '../types.ts';
import { types } from './questions.ts';
import type { SystemOneAnswer } from './types.ts';

const read = (question: Question, raw: SystemOneAnswer): Answer<unknown> => {
	if (question.kind === 'bool') return { value: raw.noul >= 0.5, probability: raw.noul };
	if (question.kind === 'box') return { value: raw.box, probability: raw.confidence ?? NaN };
	return pick(question, raw.probabilities);
};

export const answers = (
	wire: Readonly<Record<string, SystemOneAnswer>>,
	asked: Questions,
	name: string
) =>
	Object.fromEntries(
		Object.entries(asked).map(([key, question], index) => {
			const raw = wire[`q${index}`];
			if (raw?.type !== types[question.kind])
				throw new JudgyError(`${name} sent no ${question.kind} answer to "${key}".`);
			return [key, read(question, raw)];
		})
	);
