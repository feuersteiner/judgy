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
import type { Provider } from 'judgy';

const provider: Provider = { name: 'my-model', answer: myModel };
const judgy = new Judgy(provider, { yes: 0.7, no: 0.3 });

const { damaged, action } = await judgy
	.context(ticket)
	.bool('damaged', 'Does the customer report a damaged item?')
	.choice('action', 'What should we do?', ['approve', 'reject', 'escalate'])
	.run();

damaged; // { value: true, probability: 0.97 }
action; // { value: 'approve', probability: 0.93, probabilities: { … } }
```

- A provider is a plain object: a `name` and an `answer` function.
- `answer(context, questions)` sends one request and returns `{ answers }` by key.
- `yes` (0.7) and `no` (0.3) are the two thresholds. `no` must be below `yes`.
- `.text()` and `.image(base64)` add context. `.score()` and `.box()` ask too.
- Nothing is sent before `run()`. All questions travel in one request.
- A failed request is retried twice, then rejects with a `JudgyError`.
- `bool`, `choice`, `score` and `box` are also exported as plain questions.

## License

MIT
