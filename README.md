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

## Functions

- map(items, question): `{ key: answer }`, in parallel. Questions: `bool(prompt)`, `choice`, `score`, `box`.
- filter(items, predicate): `{ key: text }` of the items where the predicate is `yes`.
- some(items, predicate) or every: `true` when the predicate is `yes` for any or all.
- find(items, description) or findAll, in one request: best pair or `undefined`, or all fits.
- rank(items, criterion) or rank(text, options): all pairs or options, best first.
- tag(text, { name: description }): the names that are `yes`, in order, in one request.
- match(a, b, as?): `same`, `related` or `different`, with a probability. `as` defines same.
- cite(text, statement, { against }?): `{ text, start, end, line }` proving it, or `undefined`.

## Providers

```ts
Judgy.jev(key, 'jev-latest'); // Jev, by TypeSafe
Judgy.luna(key, 'gpt-6-luna'); // GPT Luna decisions, by OpenAI
Judgy.google(key, 'gemini-decision-1'); // Gemini decisions, by Google
Judgy.clef(key, 'clef', accountId); // Clef, on Cloudflare Workers AI
Judgy.custom({ url, model, key, headers, format: 'systemone' }); // or 'luna'
```

- Each takes `{ yes, no, log }` last. `new Judgy(provider)` takes your own `Provider`.
