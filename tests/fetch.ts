import { mock, spyOn } from 'bun:test';

export const respond = (body: unknown, status = 200) => {
	mock.restore();
	return spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(body, { status }));
};

export const sent = (fetch: ReturnType<typeof respond>) => {
	const [url, init] = fetch.mock.calls[0] ?? [];
	return { url, headers: init?.headers, body: JSON.parse(`${init?.body}`) };
};
