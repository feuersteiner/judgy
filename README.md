# 💅 judgy

A tiny, zero-dependency router for System 1 decision models. Quick to judge, by design.

[![npm](https://img.shields.io/npm/v/judgy?logo=npm)](https://www.npmjs.com/package/judgy)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

> **Placeholder release.** This version reserves the name and ships no code yet. The API below is the spec for the first working release.

## What it is

System 1 models are fast, decision-focused models: they pick, classify and decide instead of generating text. Every provider ships its own SDK and request shape, so you end up rewriting the same glue code for each one.

`judgy` is one standard interface in front of all of them. Build a context, ask typed questions, and run them on whichever provider you choose, without writing a new integration each time.

- **Decision models only.** It is not a wrapper for generative LLMs.
- **Tiny, zero dependencies.** No vendor SDKs. Every provider is a plain `fetch` call.
- **TypeScript first.** Answers are typed from the questions you ask.

## Install

```bash
npm install judgy
```

## Quick start

```ts
import { createJudgy, context, question } from 'judgy';

const key = process.env.TYPESAFE_AI_API_KEY;
if (!key) throw new Error('Set TYPESAFE_AI_API_KEY to your TypeSafe API key.');

const judgy = createJudgy().jev(key, 'jev-latest');

const ctx = context().text('Refund request: the item arrived broken.');
const fraud = question('fraud').ask('Does this look fraudulent?').bool();

const answer = await judgy.run(ctx, fraud);

if (answer.ok) {
	answer.value; // boolean
	answer.probability; // how likely the answer is true, 0 to 1
}
```

## Client

Pick a provider and pass its API key and model. The call returns a ready client. Clef runs on Cloudflare Workers AI, so it also takes your Cloudflare account id.

```ts
createJudgy().jev(key, model);
createJudgy().luna(key, model);
createJudgy().google(key, model);
createJudgy().clef(key, model, accountId);
```

| Provider                     | Call                           | Models                                    |
| ---------------------------- | ------------------------------ | ----------------------------------------- |
| Jev (TypeSafe)               | `.jev(key, model)`             | `jev-latest`, `jev-preview`, `jev-1.14.0` |
| GPT Luna decisions (OpenAI)  | `.luna(key, model)`            | `gpt-6-luna`                              |
| Google decisions (Gemini)    | `.google(key, model)`          | `gemini-decision-1`                       |
| Clef (Cloudflare Workers AI) | `.clef(key, model, accountId)` | `clef`, `clef-flash`                      |

Every client exposes the same `run` method, so switching provider is a one-line change.

`createJudgy()` takes one optional setting: your own `fetch`, for tests, proxies or logging. It defaults to the global `fetch`.

```ts
createJudgy({ fetch: myFetch }).jev(key, model);
```

## Context

The context is what the model judges. `.text()` and `.image()` can be repeated.

```ts
const ctx = context().text(ticket).image(photoBase64);
```

Images are base64 strings, PNG or JPEG. judgy reads the format from the data, so there is nothing else to pass.

All four providers accept images. When an image goes past a provider's documented count or size limit, judgy logs a `console.error`, leaves that image out and still runs the questions with the rest of the context:

- Clef: at most four images, 4 MiB each and 8 MiB in all. It sees them before the text.
- Jev: at most 16 MiB per image. TypeSafe still calls image support a preview, and judgy opts in for you.

judgy can't know every model's rules in advance. A provider that rejects an image for another reason, such as its pixel dimensions, fails the whole request.

## Questions

A question has an id, a prompt and one of three kinds. The kind is the last call and returns an immutable question. Each kind takes criteria that tell the model what its answers mean.

```ts
const fraud = question('fraud').ask('Does this look fraudulent?').bool({
	true: 'The photo looks staged or reused.',
	false: 'Nothing suspicious.'
});

const action = question('action').ask('What should we do?').choice({
	approve: 'The damage is clear and the order is recent.',
	reject: 'No damage is visible, or the claim is out of policy.',
	escalate: 'The evidence is unclear.'
});

const urgency = question('urgency')
	.ask('How urgent is this?')
	.score(['Can wait a week.', 'Should be handled today.', 'Needs a reply within the hour.']);
```

| Kind                | Criteria                                    | Answer value                              |
| ------------------- | ------------------------------------------- | ----------------------------------------- |
| `.bool(criteria?)`  | optional descriptions of `true` and `false` | `boolean`, true from a probability of 0.5 |
| `.choice(criteria)` | 2 to 255 options, each with a description   | one of the options                        |
| `.score(levels)`    | 2 to 10 level descriptions, lowest first    | level number from 0, can fall between two |

Option names have no surrounding spaces and at most 128 characters, the strictest rule among the providers, so a question works on all of them. Criteria are optional for `bool` and `choice`. `.bool()` works on its own, and `.choice("approve", "reject", "escalate")` takes bare option names.

## Run

`run` takes a context and one question, and resolves to its answer. Check `ok` before reading the value.

```ts
const answer = await judgy.run(ctx, fraud);

if (answer.ok) {
	answer.value; // boolean
	answer.probability; // how likely the answer is true, 0 to 1
} else {
	answer.error; // JudgyError
}
```

Pass several questions to get a record keyed by question id.

```ts
const answers = await judgy.run(ctx, [action, fraud, urgency]);

if (answers.action.ok) answers.action.value; // "approve" | "reject" | "escalate"
if (answers.fraud.ok) answers.fraud.value; // boolean
if (answers.urgency.ok) answers.urgency.value; // number, 0 to 2 here
```

When the array isn't written out as a literal, TypeScript can't know which ids it holds, so every key in the result is optional.

Questions in one run are independent. Each sees the context, never another question's answer. All of them travel in a single request.

### Failures

`run` does not reject when a provider fails. The failure comes back as the answer.

- If the request fails, every answer has `ok: false` and the same `error`.
- If the provider declines one question, only that answer fails. Of the four, only GPT Luna declines single questions.
- If one answer comes back malformed, only that answer fails.

`run` throws only for mistakes in your code, always before any request is sent. Ids must be unique within a run, and a run can't hold more questions than its provider takes: 64 for Clef, 400 for GPT Luna and 1,000 for Google. Either mistake throws a `JudgyError`.

## Types

```ts
interface Question<Id extends string, A extends Answer> {
	readonly id: Id;
	readonly prompt: string;
	readonly kind: 'choice' | 'bool' | 'score';
}

interface ChoiceQuestion<Id extends string, O extends string> extends Question<
	Id,
	ChoiceAnswer<O>
> {
	readonly options: readonly O[];
	readonly criteria?: Readonly<Partial<Record<O, string>>>;
}
interface BoolQuestion<Id extends string> extends Question<Id, BoolAnswer> {
	readonly criteria?: { readonly true?: string; readonly false?: string };
}
interface ScoreQuestion<Id extends string> extends Question<Id, ScoreAnswer> {
	readonly levels: readonly string[]; // lowest first
}

interface Ok<T> {
	readonly ok: true;
	readonly value: T;
	readonly raw: unknown; // the provider's answer, untouched
}
interface Failed {
	readonly ok: false;
	readonly error: JudgyError;
}

interface BoolOk extends Ok<boolean> {
	readonly probability: number; // probability of true
}
interface ChoiceOk<O extends string> extends Ok<O> {
	readonly confidence: number;
	readonly probabilities: Readonly<Record<O, number>>;
}
interface ScoreOk extends Ok<number> {
	readonly confidence: number;
	readonly probabilities: readonly number[]; // one per level
}

type BoolAnswer = BoolOk | Failed;
type ChoiceAnswer<O extends string> = ChoiceOk<O> | Failed;
type ScoreAnswer = ScoreOk | Failed;

type Answer = BoolAnswer | ChoiceAnswer<string> | ScoreAnswer;
```

## Status

`0.0.1` is a name reservation. Watch or star the [GitHub repository](https://github.com/feuersteiner/judgy) to follow progress.

## License

[MIT](LICENSE)
