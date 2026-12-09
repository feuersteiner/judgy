import type { BoolAnswer, Refusal } from '#questions';
import type { Judgy } from '../index.ts';

const splitPassages = (source: string) => {
	const nonBlankLines = [...source.matchAll(/\S(?:.*\S)?/g)];
	return nonBlankLines.map((match) => {
		const text = match[0];
		const start = match.index;
		const end = start + text.length;
		const line = source.slice(0, start).split('\n').length;
		return { text, start, end, line };
	});
};

const readProbability = (answer: BoolAnswer | Refusal) =>
	'probability' in answer ? answer.probability : -1;

const compareProbability = (first: { probability: number }, second: { probability: number }) =>
	second.probability - first.probability;

export const cite = async (
	judgy: Judgy,
	source: string,
	statement: string,
	{
		provesPrompt = `This passage proves the statement: ${statement}`,
		contradictsPrompt = `This passage contradicts the statement: ${statement}`,
		confidence = 0.75
	}: { provesPrompt?: string; contradictsPrompt?: string; confidence?: number } = {}
) => {
	const passages = splitPassages(source);

	const judgedPassages = await Promise.all(
		passages.map(async (passage) => {
			const question = judgy.chain().text(passage.text);
			const answers = await question
				.bool('proves', provesPrompt)
				.bool('contradicts', contradictsPrompt)
				.run();
			return {
				proves: { ...passage, probability: readProbability(answers.proves) },
				contradicts: { ...passage, probability: readProbability(answers.contradicts) }
			};
		})
	);

	const isHighSignal = (citation: { probability: number }) => citation.probability >= confidence;
	const proves = judgedPassages
		.map((judged) => judged.proves)
		.filter(isHighSignal)
		.toSorted(compareProbability);
	const contradicts = judgedPassages
		.map((judged) => judged.contradicts)
		.filter(isHighSignal)
		.toSorted(compareProbability);

	return { proves, contradicts };
};
