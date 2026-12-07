# 💅 judgy

Lodash for System One: array functions where the predicate is a sentence.

[![npm](https://img.shields.io/npm/v/judgy?logo=npm)](https://www.npmjs.com/package/judgy)
[![Discord](https://img.shields.io/badge/Discord-Join-5865F2?logo=discord&logoColor=white)](https://discord.gg/kESK4bgEPW)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

```sh
npm install judgy
```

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

- `yes` (0.7) and `no` (0.3) are the two thresholds. `no` must be below `yes`.
- `.text()` and `.image(base64)`, a PNG or JPEG, add context. `.score()` and `.box()` ask too.
- Nothing is sent before `run()`. All questions travel in one request.
- Network errors, 429 and 5xx are retried twice. Failures reject with a `JudgyError`.
- `bool`, `choice`, `score` and `box` make the question that `map` asks.

## Functions

- map(items, question): Asks one question about each item, one request per item, in parallel.
- filter(items, predicate): Keeps the items where the predicate is `yes`.
- some(items, predicate): Tells whether the predicate is `yes` for at least one item.
- every(items, predicate): Tells whether the predicate is `yes` for all items.
- find(items, description): Picks the item that fits best, compared with the others in one request.
- findAll(items, description): Same single request as `find`, but keeps every item that fits.
- rank(items, criterion): Scores each item against the criterion, one parallel request per item, then sorts.
- rank(text, options): Ranks options against one text in one Choice, sorted by probability.
- tag(text, tags): Says which tags apply, one yes/no per tag, all in one request.
- match(a, b, as?): Rates two texts as same, related or different, where `as` defines same.
- cite(text, statement, { against, by }?): Finds the exact passage that proves the statement.

## Providers

```ts
Judgy.jev(key, 'jev-latest'); // Jev, by TypeSafe
Judgy.luna(key, 'gpt-6-luna'); // GPT Luna decisions, by OpenAI
Judgy.google(key, 'gemini-decision-1'); // Gemini decisions, by Google
Judgy.clef(key, 'clef', accountId); // Clef, on Cloudflare Workers AI
Judgy.custom({ url, model, key, headers, format: 'systemone' }); // or 'luna'
```

- Each takes an optional `{ yes, no, log }` last. Only Jev answers `box`.
- `new Judgy(provider)` takes your own: an object with a `name` and an `answer` function.
- `answer(context, questions)` sends one request and returns `{ answers }` by key.

## Reference

`llms.txt` is this README with each function's full reference and examples.
`judgy/docs` exports those function docs as data.

## License

MIT
