import { provider } from '../provider.ts';
import { decisions } from './decisions.ts';

export const luna = (key: string, model: string) =>
	provider(
		{
			name: 'luna',
			url: 'https://api.openai.com/v1/decisions',
			headers: { Authorization: `Bearer ${key}` },
			limit: 400
		},
		decisions(model)
	);
