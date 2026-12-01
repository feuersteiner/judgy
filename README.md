# 💅 judgy

A tiny, zero-dependency router for System 1 decision models. Build a context, ask typed
questions and get calibrated answers from any provider. Quick to judge, by design.

[![npm](https://img.shields.io/npm/v/judgy?logo=npm)](https://www.npmjs.com/package/judgy)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

judgy speaks to [Jev](https://docs.typesafe.ai/api/system-one) by TypeSafe,
[GPT Luna decisions](https://developers.openai.com/api/docs/guides/decisions) by OpenAI,
[Gemini decisions](https://aistudio.google.com/docs/decisions-api) by Google and
[Clef](https://developers.cloudflare.com/workers-ai/models/clef/) on Cloudflare Workers AI.
Every provider is one plain `fetch` call, with no vendor SDK.

## See judgy in ten lines

```ts
import { context, createJudgy, question } from 'judgy';

const judgy = createJudgy().jev(process.env.TYPESAFE_AI_API_KEY ?? '', 'jev-latest');
const ticket = context().text('The mug arrived with a big crack. I need a replacement by Friday.');

const answers = await judgy.run(ticket, [
	question('damaged').ask('Does the customer report a damaged item?').bool(),
	question('action').ask('What should we do?').choice('approve', 'reject', 'escalate'),
	question('urgency').ask('How urgent is this?').score(['This week.', 'Today.', 'Within the hour.'])
]);
```

Three questions travel in one request and come back typed: `answers.damaged.value` is a
`boolean`, `answers.action.value` is `'approve' | 'reject' | 'escalate'` and
`answers.urgency.value` is a level from 0 to 2. Each answer carries its probabilities.

## Get started

### 1. Install

```sh
npm install judgy
```

### 2. Ask

Pick a provider, build a context and ask a question. Check `ok` before reading the value:

```ts
import { context, createJudgy, question } from 'judgy';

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

### 3. Switch providers

Every client exposes the same `run`, so switching provider is a one-line change:

```ts
createJudgy().jev(key, 'jev-latest');
createJudgy().luna(key, 'gpt-6-luna');
createJudgy().google(key, 'gemini-decision-1');
createJudgy().clef(key, 'clef', accountId);
```

Pass your own `fetch` for tests, proxies or logging. It defaults to the global `fetch`:

```ts
createJudgy({ fetch: myFetch }).jev(key, model);
```

## Why judgy?

- **Decision models only.** System 1 models pick, classify and decide instead of generating
  text. judgy is not a wrapper for generative LLMs.
- **Tiny, zero dependencies.** No vendor SDKs. Each provider is a plain `fetch` call that
  follows its official API reference.
- **TypeScript first.** Answers are typed from the questions you ask, and failures come back
  as values instead of exceptions.

## Documentation

### Providers

| Provider                     | Call                           | Models                                    |
| ---------------------------- | ------------------------------ | ----------------------------------------- |
| Jev (TypeSafe)               | `.jev(key, model)`             | `jev-latest`, `jev-preview`, `jev-1.14.0` |
| GPT Luna decisions (OpenAI)  | `.luna(key, model)`            | `gpt-6-luna`                              |
| Google decisions (Gemini)    | `.google(key, model)`          | `gemini-decision-1`                       |
| Clef (Cloudflare Workers AI) | `.clef(key, model, accountId)` | `clef`, `clef-flash`                      |

Clef runs on Cloudflare Workers AI, so it also takes your Cloudflare account id.

### Context

The context is what the model judges. `.text()` and `.image()` can be repeated:

```ts
const ctx = context().text(ticket).image(photoBase64);
```

Images are base64 strings, PNG or JPEG. judgy reads the format from the data, so there is
nothing else to pass.

All four providers accept images. When an image goes past a provider's documented count or
size limit, judgy logs a `console.error`, leaves that image out and still runs the questions
with the rest of the context:

- Clef: at most four images, 4 MiB each and 8 MiB in all. It sees them before the text.
- Jev: at most 16 MiB per image. TypeSafe still calls image support a preview, and judgy opts
  in for you.

judgy can't know every model's rules in advance. A provider that rejects an image for another
reason, such as its pixel dimensions, fails the whole request.

### Questions

A question has an id, a prompt and one of three kinds. The kind is the last call and returns
an immutable question. Each kind takes criteria that tell the model what its answers mean:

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

Criteria are optional for `bool` and `choice`: `.bool()` works on its own, and
`.choice('approve', 'reject', 'escalate')` takes bare option names. Option names have no
surrounding spaces and at most 128 characters, the strictest rule among the providers, so a
question works on all of them.

### Run

`run` takes a context and one question, and resolves to its answer:

```ts
const answer = await judgy.run(ctx, fraud);

if (answer.ok) {
	answer.value; // boolean
	answer.probability; // how likely the answer is true, 0 to 1
} else {
	answer.error; // JudgyError
}
```

Pass several questions to get a record keyed by question id:

```ts
const answers = await judgy.run(ctx, [action, fraud, urgency]);

if (answers.action.ok) answers.action.value; // "approve" | "reject" | "escalate"
if (answers.fraud.ok) answers.fraud.value; // boolean
if (answers.urgency.ok) answers.urgency.value; // number, 0 to 2 here
```

When the array isn't written out as a literal, TypeScript can't know which ids it holds, so
every key in the result is optional.

Questions in one run are independent. Each sees the context, never another question's answer.
All of them travel in a single request.

### Failures

`run` does not reject when a provider fails. The failure comes back as the answer:

- If the request fails, every answer has `ok: false` and the same `error`.
- If the provider declines one question, only that answer fails. Of the four, only GPT Luna
  declines single questions.
- If one answer comes back malformed, only that answer fails.

`run` throws only for mistakes in your code, always before any request is sent. Ids must be
unique within a run, and a run can't hold more questions than its provider takes: 64 for Clef,
400 for GPT Luna and 1,000 for Google. Either mistake throws a `JudgyError`.

### Types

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

## Repository structure

Install dependencies with Bun, then run commands from the repository root. The published
package runs anywhere `fetch` does.

```sh
bun install       # also installs the lefthook Git hooks
bun run lint      # Prettier, then ESLint
bun run check     # tsc --noEmit, tests included
bun run test      # bun test, with a fake fetch
bun run build     # JavaScript and declarations in dist/
```

- [`src/context`](src/context), [`src/question`](src/question) and [`src/answer`](src/answer):
  the builders and the answer types.
- [`src/client`](src/client): `createJudgy` and the shared `run`.
- [`src/providers`](src/providers): one adapter per provider. Jev, Clef and Gemini share the
  System One mapping in [`src/providers/jev`](src/providers/jev).
- [`tests`](tests): unit tests against each provider's documented request and response format.

The tests never call a provider. [AGENTS.md](AGENTS.md) holds the layout rules that ESLint
enforces.

## Roadmap

```mermaid
flowchart LR
    core["✅ Core API<br/>contexts · typed questions · one request"]
    providers["✅ Four providers<br/>Jev · GPT Luna · Gemini · Clef"]
    box["🗓️ Box questions<br/>Jev 1.14 bounding boxes"]
    entries["🗓️ Provider entry points<br/>import only what you call"]
    retries["🗓️ Retries<br/>backoff on rate limits"]
    core --> providers --> box --> entries --> retries
```

✅ shipped · 🚧 in progress · 🗓️ planned. `0.1.0` is the first working release, and the API
may still change before `1.0`.

## Community and contributing

Report bugs and suggest features through
[GitHub Issues](https://github.com/feuersteiner/judgy/issues). Watch or star the repository to
follow progress.

## License

[MIT](LICENSE).
