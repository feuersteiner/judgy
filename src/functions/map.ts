import type { Judgy } from '../index.ts';
import type { Question } from '../questions/types.ts';

export const map = async <Kind extends Question>(
	judgy: Judgy,
	items: Readonly<Record<string, string>>,
	question: Kind
) =>
	Object.fromEntries(
		await Promise.all(
			Object.entries(items).map(
				async ([key, value]) =>
					[key, (await judgy.chain().text(value).ask('answer', question).run()).answer] as const
			)
		)
	);
