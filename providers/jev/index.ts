import { provider } from '../provider.ts';
import { systemone } from './systemone.ts';

export const jev = (key: string, model: string) =>
	provider(
		{
			name: 'jev',
			url: 'https://api.typesafe.ai/v1/systemone',
			headers: { Authorization: `Bearer ${key}`, 'TypeSafe-Danger-Zone-Images': 'true' },
			box: true
		},
		systemone(model)
	);
