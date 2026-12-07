import { expect, mock, test } from 'bun:test';
import { Judgy } from '../../index.ts';
import type { Provider, Question, TextInputContext } from '../../index.ts';
import { answering } from '../fake.ts';

const claim = 'Guaranteed to double your conversions in 30 days.';
const email = `Hi Sam,\n\nThanks for the call.\n${claim}\nBest, Alex`;

const quoting = (word: string, proves = 0.95) => {
	const answer = (question: Question, { text: listed }: TextInputContext) => {
		const hit = listed.includes(word);
		const ids = [...listed.split(word)[0]!.matchAll(/^(\d+): /gm)];
		const fits = hit ? proves : 0.71;
		return question.kind === 'choice'
			? { value: ids.at(-1)![1], probability: hit ? 0.5 : 1 }
			: { value: fits >= 0.5, probability: fits };
	};
	return {
		name: 'fake',
		answer: mock<Provider['answer']>(async ([part], questions) => ({
			answers: Object.fromEntries(
				Object.entries(questions).map(([key, q]) => [key, answer(q, part as TextInputContext)])
			)
		}))
	};
};

test('finds the line that proves the statement, with its exact offsets', async () => {
	const judgy = new Judgy(quoting('Guaranteed'));
	const citation = await judgy.cite(email, 'The text promises a result.');
	expect(citation).toEqual({ text: claim, start: 30, end: 79, line: 4, probability: 0.95 });
});

test('is undefined when nothing proves the statement or it is refused', async () => {
	const judgy = new Judgy(quoting('Guaranteed', 0.04));
	expect(await judgy.cite(email, 'The text mentions a refund.')).toBeUndefined();
	const refusing = new Judgy(answering(() => ({ refused: 'safety' })));
	expect(await refusing.cite(email, 'The text promises a result.')).toBeUndefined();
});

test('asks for the passage that contradicts the statement with against', async () => {
	const provider = quoting('Guaranteed');
	await new Judgy(provider).cite(email, 'The text promises no result.', { against: true });
	const prompts = Object.values(provider.answer.mock.calls[0]![1]).map(({ prompt }) => prompt);
	expect(prompts).toEqual([
		expect.stringContaining('contradict this statement'),
		expect.stringContaining('contradict this statement')
	]);
});

test('zooms into a long text and still returns the exact line', async () => {
	const lines = Array.from({ length: 450 }, (_, at) => `Entry ${at + 1} is fine.`);
	lines[299] = 'The key is under the mat.';
	const source = lines.join('\n');
	const provider = quoting('mat.');
	const citation = await new Judgy(provider).cite(source, 'The text says where the key is.');
	expect(citation).toMatchObject({ text: 'The key is under the mat.', line: 300 });
	expect(source.slice(citation!.start, citation!.end)).toBe(citation!.text);
	expect(provider.answer).toHaveBeenCalledTimes(2);
});

test('ranks the parts of a text past 100,000 characters by whether they prove it', async () => {
	const lines = Array<string>(3000).fill('Nothing to see on this line, it is fine.');
	lines[99] = 'The key is under the mat.';
	const judgy = new Judgy(quoting('mat.'));
	const citation = await judgy.cite(lines.join('\n'), 'It says where the key is.');
	expect(citation).toMatchObject({ text: lines[99], line: 100, probability: 0.95 });
});

test('cuts a one-line blob into sentences', async () => {
	const filler = 'This sentence only fills the blob so that its one line runs long. ';
	const blob = `${filler.repeat(4)}${claim} ${filler.repeat(4)}`;
	const citation = await new Judgy(quoting('Guaranteed')).cite(blob, 'It promises a result.');
	const start = filler.length * 4;
	expect(citation).toMatchObject({ text: claim, start, end: start + claim.length, line: 1 });
});
