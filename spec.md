# judgy: Lodash for System One

Lodash, but the predicate is a sentence. judgy turns the System One primitives into array operations
over meaning. This replaces the 0.1 API; nothing is kept for compatibility.

## Client and providers

```ts
import { Judgy } from 'judgy';

const judgy = Judgy.jev(key, 'jev-latest', { yes: 0.7, no: 0.3, log: console.log });
```

- The client receives one provider when it is created: `new Judgy(provider, options)`.
- `Judgy.jev`, `Judgy.luna`, `Judgy.google` and `Judgy.clef` are that same call with the built-in
  provider filled in.
- `Judgy.custom({ url, model, key, headers, format }, options)` is the custom client: your own
  endpoint that speaks a known wire format, `systemone` or `luna`.
- A provider is a plain object with one function, `answer(context, questions)`. Anything else, such
  as a local model with its own format, is an object you write and pass to `new Judgy(...)`.
- Options: `yes` and `no`, the two thresholds (0.7 and 0.3 by default; between them is `unsure`),
  and `log`, an optional function called with each request, its tokens and its duration.

## Questions

Build the context, ask one question at a time, send everything on `run()`:

```ts
const { damaged, action } = await judgy
	.context(ticket)
	.bool('damaged', 'Does the customer report a damaged item?')
	.choice('action', 'What should we do?', {
		approve: 'Refund or replace the item.',
		reject: 'Nothing is owed.',
		escalate: ''
	})
	.run();

damaged; // { value: true, probability: 0.97 }
action; // { value: 'approve', probability: 0.93 }
```

- `context(text)` takes a string; `.text(...)` and `.image(base64)` add more parts.
- Four question steps: `bool`, `choice`, `score`, and `box` for images (where something is in the
  picture, as `top`, `bottom`, `left`, `right`). `box` is Jev only today.
- Each step takes the key its answer comes back under. The result is typed from the chain.
- `choice` takes options as `{ option: explanation }`: what each option means, or `''`.
- All questions travel in one request. Each answer is `{ value, probability }`.
- A provider may refuse a question. Its answer is then `{ refused: reason }`, and never `yes`.

## Array functions

Items always come in as a dict, `{ key: text }`. The key is yours (an id, a path) and is how every
result traces back. Results have two shapes only:

- a **dict** with your keys, when order does not matter;
- a **pair** `[key, text]`, or a list of pairs, when the result is one item or an order.

Every function returns a promise. The examples use:

```ts
const tickets = { t1: 'The mug arrived cracked.', t2: 'Love it!', t3: 'Site is down!' };
```

### `map(items, question)`

Asks one question about each item. Every function below is `map` plus plain code.

- Returns a dict `{ key: Answer }`, where an answer is `{ value, probability }` or a refusal.
- One request per item, in parallel.

```ts
await judgy.map(tickets, bool('Is the customer unhappy?'));
// => { t1: { value: true, probability: 0.98 },
//      t2: { value: false, probability: 0.02 },
//      t3: { value: true, probability: 0.95 } }

await judgy.map(tickets, choice('What is it about?', { damage: '', outage: '', praise: '' }));
// => { t1: { value: 'damage', probability: 0.95 }, t2: { … }, t3: { … } }
```

### `filter(items, predicate)`

Keeps the items where the predicate is `yes`.

- Returns a dict `{ key: text }`: the kept items under their keys.

```ts
await judgy.filter(tickets, 'The customer is unhappy.');
// => { t1: 'The mug arrived cracked.', t3: 'Site is down!' }
```

### `some(items, predicate)`

- Returns `boolean`: true when the predicate is `yes` for at least one item.

```ts
await judgy.some(tickets, 'The customer is unhappy.');
// => true
```

### `every(items, predicate)`

- Returns `boolean`: true when the predicate is `yes` for all items.

```ts
await judgy.every(tickets, 'The customer is unhappy.');
// => false
```

### `find(items, description)`

Picks the one item that fits best. All items go in a single request as one Choice, so they are
compared with each other, not judged alone.

- Returns a pair `[key, text]`, or `undefined` when none fits.

```ts
await judgy.find(tickets, 'A problem with the website.');
// => ['t3', 'Site is down!']

await judgy.find(tickets, 'A question about an invoice.');
// => undefined
```

### `findAll(items, description)`

Same single request as `find`, but keeps every item that fits.

- Returns a list of pairs `[key, text]`, best first. Empty when none fits.

```ts
await judgy.findAll(tickets, 'Something went wrong for the customer.');
// => [['t3', 'Site is down!'], ['t1', 'The mug arrived cracked.']]
```

### `rank(items, criterion)`

Scores each item against the criterion, then sorts.

- Returns a list of pairs `[key, text]`: all the items, best first, refused ones last.
- One request per item, in parallel.

```ts
await judgy.rank(tickets, 'Needs an answer today.');
// => [['t3', 'Site is down!'], ['t1', 'The mug arrived cracked.'], ['t2', 'Love it!']]
```

## Text functions

These take one text, not a list.

### `rank(text, options)`

Ranks options against one text. One Choice, sorted by probability.

- Takes options as `choice` does, `{ option: explanation }`.
- Returns `string[]`: all the option names, most fitting first.
- Rejects with a `JudgyError` that carries the reason when the provider refuses.

```ts
await judgy.rank('The mug arrived cracked.', {
	billing: 'About a charge or a refund.',
	damage: 'The item arrived broken.',
	delay: 'The item arrived late.'
});
// => ['damage', 'delay', 'billing']
```

### `tag(text, tags)`

Says which tags apply. One yes/no per tag in one request, so several or none can apply.

- Returns `string[]`: the names of the tags that are `yes`, in the order given.

```ts
await judgy.tag('The mug arrived cracked and a week late.', {
	damage: 'The item arrived broken.',
	delay: 'The item arrived late.',
	billing: 'About a charge or a refund.'
});
// => ['damage', 'delay']
```

### `match(a, b, as?)`

Says whether two texts are about the same thing. `as` says what "same" means; without it the model
decides, and results drift.

- Returns `{ value: 'same' | 'related' | 'different', probability: number }`, or the refusal.
- `related` is the honest middle (a reissue, a branch, a newer version): the pile a person reviews.
- One request, one Score with three levels.

```ts
await judgy.match('Acme Inc., 12 Main St', 'ACME Incorporated, Main Street 12', 'the same company');
// => { value: 'same', probability: 0.96 }

await judgy.match('Abbey Road (1969)', 'Abbey Road (2019 remaster)', 'the same album');
// => { value: 'related', probability: 0.81 }
```

### `cite(text, statement)`

Finds the exact passage that proves the statement. No model writes text, so the quote is selected
from the source, never produced.

- Returns `{ text, start, end, line, probability } | undefined`.
- `text` is always `source.slice(start, end)`; `line` is 1-based. `undefined` when nothing proves it.

```ts
await judgy.cite(email, 'The text promises a result.');
// => { text: 'Guaranteed to double your conversions in 30 days.',
//      start: 212, end: 261, line: 4, probability: 0.93 }

await judgy.cite(email, 'The text mentions a refund.');
// => undefined

await judgy.cite(email, 'The text promises no result.', { against: true });
// => the passage that breaks the statement (what a linter needs)
```

How it finds it:

- **Pieces.** Lines when the text has lines (code, Markdown, lists). Chunks when it is a blob: cut
  at sentence ends, about 300 characters at most. judgy picks from the average line length;
  `{ by: 'line' | 'chunk' }` overrides it.
- **One question.** Each piece gets a short id in front. A Choice asks which piece proves the
  statement; a yes/no in the same request asks whether any piece does. That second answer is how
  `cite` returns `undefined` instead of the least bad piece.
- **Zoom, for long texts.** A Choice takes about 200 options. A longer text is first cut into about
  200 coarse pieces; the model picks one, judgy cuts inside it and asks again. Two steps cover
  40,000 lines, and the text is sent once.
- **Too large for one request.** The text is split into parts that fit, searched in parallel, and
  the best part wins.

The numbers (300, 200) are starting values, to be set by an eval before release.

## Rules

- Nothing is sent before `run()` or before a function is awaited.
- A request that still fails after two retries rejects with a `JudgyError`.
- Zero dependencies, 70 lines per file.
- Two entry points: `judgy` for the class, `judgy/docs` for the function docs as data.

## Layout

No `src` folder. The repository root is the library:

```text
index.ts          the Judgy class, the main export
types.ts          public types, the Doc type included
docs.ts           every function's doc in one list (`judgy/docs`)
providers/        jev/  luna/  google/  clef/  custom/
questions/        the context chain: bool, choice, score, box
requests/         parallel sending, retries, log
functions/        one folder per function
tests/
```

Each function is one folder that holds everything about it:

```text
functions/filter/
  index.ts        the implementation
  types.ts        its options and its return shape
  doc.ts          its documentation, as a typed object
```

```ts
// functions/filter/doc.ts
export default {
	name: 'filter',
	signature: 'filter(items, predicate)',
	summary: 'Keeps the items where the predicate is `yes`.',
	returns: 'A dict `{ key: text }`: the kept items under their keys.',
	examples: [
		{
			code: "await judgy.filter(tickets, 'The customer is unhappy.');",
			result: "{ t1: 'The mug arrived cracked.', t3: 'Site is down!' }"
		}
	]
} satisfies Doc;
```

- `doc.ts` is the single source for a function's documentation. The README function section,
  `llms.txt`, and later a CLI `docs` command and an MCP server all read `docs.ts`; none is written
  by hand.
- The doc is type-checked: a function without a summary, a return or an example fails
  `bun run check`.
- `Judgy` stays thin: each method is one line that calls into `functions/<name>/`.
- A larger function adds files beside these three, five at most: `cite` has `pieces.ts` and
  `zoom.ts`.
- Folders are kebab-case (`functions/find-all/`); both `rank` forms share `functions/rank/`.
- Leaving `src` changes the build (`rootDir` and `include` in `tsconfig.build.json`) and the
  folder-naming lint rule, which only matches `**/src/**` today.

## Roadmap

One step per pull request, each with its tests and its `doc.ts`:

1. **Skeleton:** the layout, the build without `src`, the `Judgy` class, the provider interface, the
   `Doc` type and `docs.ts`.
2. **Questions:** the context chain with `bool`, `choice`, `score` and `box`.
3. **Providers:** port Jev, Luna, Gemini and Clef, then add `custom`.
4. **`map`, `filter`, `some`, `every`.**
5. **`find`, `findAll`, both `rank` forms.**
6. **`tag`, `match`.**
7. **`cite`,** with the eval that sets its two numbers.
8. **Generated docs:** the README function section and `llms.txt` from `docs.ts`. The CLI and the
   MCP server come after 1.0.

## agentests v2 on top

Files go in as `{ path: content }`. A fuzzy selector is `filter`, which returns the kept paths. An
assert is a `bool` on the file; when it fails, `cite` with `against` gives the finding its line and
quote. `warn` and `fail` are the client's two thresholds.

## Dropped

`partition`, `reject`, `groupBy`, `countBy`, `uniq`, `intersection`, `difference`, `segment`,
`verify`, `route`, `take`, `thru`, `audit`, `extract`, `scorecard`, `classifyTree`.
