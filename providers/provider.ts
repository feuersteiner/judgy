import { JudgyError } from '../errors.ts';
import type { Endpoint, Format, Provider } from './types.ts';

export const provider = <Json>(
	{ name, url, headers, limit = Infinity, box = false }: Endpoint,
	format: Format<Json>
): Provider => ({
	name,
	answer: async (context, questions) => {
		const kinds = Object.values(questions).map(({ kind }) => kind);
		if (kinds.length > limit)
			throw new JudgyError(`${name} takes at most ${limit} questions, got ${kinds.length}.`);
		if (!box && kinds.includes('box')) throw new JudgyError(`${name} cannot answer box questions.`);
		const response = await fetch(url, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', ...headers },
			body: JSON.stringify(format.request(context, questions))
		});
		if (!response.ok)
			throw new JudgyError(
				`${name} responded with HTTP ${response.status}: ${await response.text()}`,
				{ status: response.status }
			);
		return format.response((await response.json()) as Json, questions);
	}
});
