import { BaseProvider, InputContextTypeEnum, QuestionKindEnum } from '../index.ts';
import type { Answer, BoolAnswer, InputContext, Question, Refusal } from '../index.ts';

export const tickets = { t1: 'The mug arrived cracked.', t2: 'Love it!', t3: 'Site is down!' };

export interface FakeRequest {
	readonly context: readonly InputContext[];
	readonly questions: Readonly<Record<string, Question>>;
}

export type Decide = (
	context: readonly InputContext[],
	question: Question,
	key: string
) => Answer | Refusal;

export const createBoolAnswer = (probability: number): BoolAnswer => ({
	kind: QuestionKindEnum.Bool,
	value: probability >= 0.5,
	probability
});

export const decideByText =
	(answers: Readonly<Record<string, Answer | Refusal>>) => (context: readonly InputContext[]) => {
		const text = context.map(({ value }) => value).join('\n');
		return answers[text] ?? { refused: `No answer for ${text}.` };
	};

export class FakeProvider extends BaseProvider<FakeRequest, FakeRequest> {
	readonly name = 'fake';
	readonly requests: FakeRequest[] = [];
	override readonly allowedInputs: InputContextTypeEnum[];
	override readonly allowedQuestions: readonly QuestionKindEnum[];
	private readonly decide: Decide;

	constructor(
		decide: Decide,
		{
			allowedInputs = Object.values(InputContextTypeEnum),
			allowedQuestions = Object.values(QuestionKindEnum)
		}: { allowedInputs?: InputContextTypeEnum[]; allowedQuestions?: QuestionKindEnum[] } = {}
	) {
		super({ url: 'fake', model: 'fake' });
		this.decide = decide;
		this.allowedInputs = allowedInputs;
		this.allowedQuestions = allowedQuestions;
	}

	protected readonly createRequest = (
		context: readonly InputContext[],
		questions: Readonly<Record<string, Question>>
	) => ({ context, questions });

	protected readonly readResponse = (request: FakeRequest) => {
		const entries = Object.entries(request.questions);
		const answers = entries.map(
			([key, question]) => [key, this.decide(request.context, question, key)] as const
		);
		return { answers: Object.fromEntries(answers), tokens: 10 };
	};

	override readonly run = async (
		context: readonly InputContext[],
		questions: Readonly<Record<string, Question>>
	) => {
		const request = this.createRequest(context, questions);
		this.requests.push(request);
		return this.readResponse(request);
	};
}
