# 💅 judgy

Lodash for System One: zero-dependency utility and array functions where the predicate is a sentence.

[![npm](https://img.shields.io/npm/v/judgy?logo=npm)](https://www.npmjs.com/package/judgy)
[![Discord](https://img.shields.io/badge/Discord-Join-5865F2?logo=discord&logoColor=white)](https://discord.gg/kESK4bgEPW)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

```sh
npm install judgy
```

## Run

```ts
import { Judgy } from 'judgy';

const judgy = Judgy.jev(key, 'jev-latest', { yes: 0.7, no: 0.3, log: console.log });

const { damaged, action } = await judgy
	.chain()
	.text(ticket)
	.bool('damaged', 'Does the customer report a damaged item?')
	.choice('action', 'What should we do?', { approve: 'Refund it.', reject: '', escalate: '' })
	.run();
```

- Options: `yes` (0.7), `no` (0.3), between is `unsure`; `log` gets requests, tokens, durations, dropped inputs and questions.
- `.text()`, `.image(base64)`, `.video(base64)`, `.pdf(base64)` add context. `.score()` asks too; `.box()` gives `top`, `bottom`, `left`, `right`; `.ask(key, question)` takes one made by `createBoolQuestion` and its siblings.
- Each step's key is typed. Answers: `{ kind, value, probability }` or `{ refused }`.
- Sent on `run()`, all questions in one request. Two retries, then `JudgyError`.

## Functions

```ts
import { createBoolQuestion } from 'judgy';

const tickets = { t1: 'The mug arrived cracked.', t2: 'Love it!', t3: 'Site is down!' };
```

### `map`

```ts
await judgy.map(tickets, createBoolQuestion('Is the customer unhappy?')); // one request per item
// { t1: { value: true, probability: 0.98 }, t2: { value: false, probability: 0.02 }, t3: { … } }
```

### `filter`

```ts
await judgy.filter(tickets, 'The customer is unhappy.');
// { t1: 'The mug arrived cracked.', t3: 'Site is down!' }
```

### `some`

```ts
await judgy.some(tickets, 'The customer is unhappy.'); // true
```

### `every`

```ts
await judgy.every(tickets, 'The customer is unhappy.'); // false
```

### `find`

```ts
await judgy.find(tickets, 'A problem with the website.'); // ['t3', 'Site is down!']
await judgy.find(tickets, 'A question about an invoice.'); // undefined
```

### `rank`

```ts
await judgy.rank(tickets, 'Needs an answer today.');
// [['t3', 'Site is down!'], ['t1', 'The mug arrived cracked.'], ['t2', 'Love it!']]
```

### `tag`

```ts
await judgy.tag(tickets.t1, { damage: 'Arrived broken.', delay: 'Arrived late.' });
// ['damage']
```

### `match`

```ts
await judgy.match('Acme Inc., 12 Main St', 'ACME Incorporated, Main Street 12', 'the same company');
// { value: true, probability: 0.96 }
await judgy.match('Abbey Road (1969)', 'Let It Be (1970)', 'the same album');
// { value: false, probability: 0.04 }
await judgy.match(invoice, order, 'the same purchase', {
	firstLabel: 'Invoice',
	secondLabel: 'Order'
});
await judgy.match(invoice, order, undefined, { prompt: 'Do both describe one purchase?' });
```

### `cite`

```ts
await judgy.cite(email, 'The text promises a result.'); // one request per line
// {
//   proves: [{ text: 'Guaranteed to double your conversions in 30 days.', start: 212, end: 261, line: 4, probability: 0.93 }],
//   contradicts: [{ text: 'Results may vary.', start: 410, end: 427, line: 9, probability: 0.81 }]
// }
await judgy.cite(email, 'The text mentions a refund.'); // { proves: [], contradicts: [] }
await judgy.cite(email, 'The text promises a result.', { confidence: 0.9 }); // 0.75 by default
await judgy.cite(email, statement, {
	provesPrompt: 'Does this back it?',
	contradictsPrompt: 'Does this break it?'
});
```

## Providers

```ts
Judgy.jev(key, 'jev-latest'); // Jev, by TypeSafe
Judgy.luna(key, 'gpt-6-luna'); // GPT Luna decisions, by OpenAI
Judgy.google(key, 'gemini-decision-1'); // Gemini decisions, by Google
Judgy.clef(key, 'clef', accountId); // Clef, on Cloudflare Workers AI
Judgy.customSystemOne({ url, model, key, headers }); // your own SystemOne endpoint
Judgy.customLuna({ url, model, key, headers }); // your own Luna decisions endpoint
```

- Each takes options last. Only Jev answers `box`.
- `new Judgy(provider, options)` takes an instance of your own class that extends `BaseProvider`.

## License

[MIT](LICENSE).

Built by [@feuersteiner](https://github.com/feuersteiner) with [@mlgxiii](https://github.com/mlgxiii).
