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

const provider = { name: 'my-model', answer: async () => ({ answers: {} }) };

const judgy = new Judgy(provider, { yes: 0.7, no: 0.3 });
```

- A provider is a plain object: a `name` and an `answer` function.
- `yes` (0.7) and `no` (0.3) are the two thresholds. `no` must be below `yes`.

## License

MIT
