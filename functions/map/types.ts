import type {
	Answer,
	BoolQuestion,
	Box,
	ChoiceAnswer,
	ChoiceQuestion,
	Question,
	ScoreQuestion
} from '../../questions/types.ts';

export type AnswerOf<Kind extends Question> =
	Kind extends ChoiceQuestion<infer Option extends string>
		? ChoiceAnswer<Option>
		: Kind extends BoolQuestion
			? Answer<boolean>
			: Kind extends ScoreQuestion
				? Answer<number>
				: Answer<Box>;
