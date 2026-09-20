import { mock } from 'bun:test';
import { question } from '../../src/index.ts';
import type { Fetch } from '../../src/index.ts';

export const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB';
export const jpeg = '/9j/4AAQSkZJRgABAQAAAQABAAD/';

export const fraud = question('fraud').ask('Does this look fraudulent?').bool({
	true: 'The photo looks staged or reused.',
	false: 'Nothing suspicious.'
});
export const action = question('action')
	.ask('What should we do?')
	.choice({ approve: 'The damage is clear.', reject: 'No damage is visible.' });
export const urgency = question('urgency')
	.ask('How urgent is this?')
	.score(['Can wait.', 'Today.', 'Within the hour.']);

/** A fetch that answers with the given responses in turn and records every request. */
export const fakeFetch = (...responses: Response[]) => {
	const fetch = mock<Fetch>();
	for (const response of responses) fetch.mockResolvedValueOnce(response);
	return fetch;
};

/** The URL, headers and parsed JSON body of a request a fake fetch received. */
export const sent = (fetch: ReturnType<typeof fakeFetch>, call = 0) => {
	const [url, init] = fetch.mock.calls[call] ?? [];
	return {
		url,
		headers: (init?.headers ?? {}) as Record<string, string>,
		body: JSON.parse(String(init?.body))
	};
};
