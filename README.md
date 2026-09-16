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
import { createJudgy, context, question } from "judgy";

const judgy = createJudgy().jev(process.env.JEV_API_KEY, "<model>");

const ctx = context().text("Refund request: the item arrived broken.");
const fraud = question("fraud").ask("Does this look fraudulent?").bool();

const answer = await judgy.run(ctx, fraud);

if (answer.ok) {
  answer.value;       // boolean
  answer.probability; // how likely the answer is true, 0 to 1
}
```

## Status

`0.0.1` is a name reservation. Watch or star the [GitHub repository](https://github.com/feuersteiner/judgy) to follow progress.

## License

[MIT](LICENSE)
