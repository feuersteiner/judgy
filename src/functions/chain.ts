import { InputContextTypeEnum } from '../utils/context.ts';
import {
	createBoolQuestion,
	createBoxQuestion,
	createChoiceQuestion,
	createScoreQuestion
} from '../questions/index.ts';
import type { InputContext } from '../utils/context.ts';
import type { BaseProvider } from '../providers/base.ts';
import type { Answer, Question, Refusal } from '../questions/types.ts';

export class JudgyChain<Answers = object> {
	private readonly providerRun: BaseProvider<unknown, never>['run'];
	readonly context: readonly InputContext[];
	readonly questions: Readonly<Record<string, Question>>;

	/** A chain that sends its context and questions through `providerRun` on `run()`. */
	constructor(
		providerRun: BaseProvider<unknown, never>['run'],
		context: readonly InputContext[] = [],
		questions: Readonly<Record<string, Question>> = {}
	) {
		this.providerRun = providerRun;
		this.context = context;
		this.questions = questions;
	}

	/** Adds a text part to the context. */
	readonly text = (text: string) => this.add(InputContextTypeEnum.Text, text);

	/** Adds a base64 image part to the context. */
	readonly image = (base64: string) => this.add(InputContextTypeEnum.Image, base64);

	/** Adds a base64 video part to the context. */
	readonly video = (base64: string) => this.add(InputContextTypeEnum.Video, base64);

	/** Adds a base64 PDF part to the context. */
	readonly pdf = (base64: string) => this.add(InputContextTypeEnum.Pdf, base64);

	/** Asks a yes/no question, answered under `key`. */
	readonly bool = <Key extends string>(key: Key, prompt: string) =>
		this.ask(key, createBoolQuestion(prompt));

	/** Asks for one of the options, answered under `key`. */
	readonly choice = <Key extends string>(
		key: Key,
		prompt: string,
		options: Readonly<Record<string, string>>
	) => this.ask(key, createChoiceQuestion(prompt, options));

	/** Asks for one of the levels, answered under `key`. */
	readonly score = <Key extends string>(
		key: Key,
		prompt: string,
		levels: Readonly<Record<string, string>>
	) => this.ask(key, createScoreQuestion(prompt, levels));

	/** Asks where something is in the image, answered under `key`. */
	readonly box = <Key extends string>(key: Key, prompt: string) =>
		this.ask(key, createBoxQuestion(prompt));

	/** Asks a ready-made question under the key. */
	readonly ask = <Kind extends Question, Key extends string>(key: Key, question: Kind) =>
		new JudgyChain<
			Omit<Answers, Key> & Record<Key, Extract<Answer, { kind: Kind['kind'] }> | Refusal>
		>(this.providerRun, this.context, { ...this.questions, [key]: question });

	/** Sends every question in one request and resolves to the answers. */
	readonly run = async () =>
		(await this.providerRun(this.context, this.questions)).answers as Answers;

	private readonly add = (type: InputContextTypeEnum, value: string) =>
		new JudgyChain<Answers>(this.providerRun, [...this.context, { type, value }], this.questions);
}
