import { mock } from 'bun:test';

export interface FetchCall {
	readonly url: string;
	readonly headers: unknown;
	readonly body: unknown;
}

const realFetch = globalThis.fetch;

export const stubFetch = (expectedUrl: string, reply: unknown, status = 200) => {
	const calls: FetchCall[] = [];
	const stub = mock(async (input: string | URL | Request, init?: RequestInit) => {
		const url = String(input);
		if (url !== expectedUrl) throw new Error(`The fetch stub got ${url}, not ${expectedUrl}.`);
		const body: unknown = JSON.parse(String(init?.body));
		calls.push({ url, headers: init?.headers, body });
		return Response.json(reply, { status });
	});
	globalThis.fetch = Object.assign(stub, { preconnect: realFetch.preconnect });
	return calls;
};

export const restoreFetch = () => {
	globalThis.fetch = realFetch;
};
