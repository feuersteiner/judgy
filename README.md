# 💅 judgy

Lodash for System One: array functions where the predicate is a sentence.

[![npm](https://img.shields.io/npm/v/judgy?logo=npm)](https://www.npmjs.com/package/judgy) [![Discord](https://img.shields.io/badge/Discord-Join-5865F2?logo=discord&logoColor=white)](https://discord.gg/kESK4bgEPW) [![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

`npm install judgy`

## Run

```ts
import { Judgy } from 'judgy';

const judgy = Judgy.jev(key, 'jev-latest', { yes: 0.7, no: 0.3 });
const { damaged, action } = await judgy
	.context(ticket)
	.bool('damaged', 'Does the customer report a damaged item?')
	.choice('action', 'What should we do?', ['approve', 'reject', 'escalate'])
	.run();

damaged; // { value: true, probability: 0.97 }
action; // { value: 'approve', probability: 0.93, probabilities: { … } }
```

- `yes` and `no` are the two thresholds. Between them is unsure.
- `.text()` and `.image(base64)` add context. `.score()` and `.box()` (Jev only) ask too.
- `run()` sends every question in one request, retried twice, else a `JudgyError`.
- `bool`, `choice`, `score` and `box` are also exported as plain questions.

## Functions

- map(items, question): `{ key: answer }`, one request per item, in parallel.
- filter(items, predicate): `{ key: text }` of the items where the predicate is `yes`.
- some(items, predicate): `true` when the predicate is `yes` for at least one item.
- every(items, predicate): `true` when the predicate is `yes` for every item.
- find(items, description): the best pair `[key, text]` in one request, or `undefined`.
- findAll(items, description): the pairs that fit, best first, in one request.
- rank(items, criterion) or rank(text, options): all pairs or options, best first.

## Providers

```ts
Judgy.jev(key, 'jev-latest'); // Jev, by TypeSafe
Judgy.luna(key, 'gpt-6-luna'); // GPT Luna decisions, by OpenAI
Judgy.google(key, 'gemini-decision-1'); // Gemini decisions, by Google
Judgy.clef(key, 'clef', accountId); // Clef, on Cloudflare Workers AI
Judgy.custom({ url, model, key, headers, format: 'systemone' }); // or 'luna'
```

- Each takes `{ yes, no, log }` last. `new Judgy(provider)` takes your own `Provider`.
