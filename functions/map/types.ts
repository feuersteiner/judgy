import type {
	Answer,
	BoolQuestion,
	Box,
	ChoiceAnswer,
	ChoiceQuestion,
	Question,
	ScoreQuestion
} from '../../questions/types.ts';

export type AnswerOf<Q extends Question> =
	Q extends ChoiceQuestion<infer O extends string>
		? ChoiceAnswer<O>
		: Q extends BoolQuestion
			? Answer<boolean>
			: Q extends ScoreQuestion
				? Answer<number>
				: Answer<Box>;
