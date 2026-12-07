import { systemone } from '../jev/systemone.ts';
import { decisions } from '../luna/decisions.ts';
import { provider } from '../provider.ts';
import type { CustomConfig } from './types.ts';

export const custom = ({ url, model, key, headers, format }: CustomConfig) => {
	const auth = key !== undefined && { Authorization: `Bearer ${key}` };
	const endpoint = { name: 'custom', url, headers: { ...auth, ...headers } };
	if (format === 'luna') return provider(endpoint, decisions(model));
	return provider({ ...endpoint, box: true }, systemone(model));
};
