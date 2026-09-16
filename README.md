# 💅 judgy

A tiny, tree-shakable router for System 1 decision models. Quick to judge, by design.

[![npm](https://img.shields.io/npm/v/judgy?logo=npm)](https://www.npmjs.com/package/judgy)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

> **Placeholder release.** This version reserves the name and ships no code yet. The first working release is in progress.

## What it is

System 1 models are fast, decision-focused models: they pick, classify and decide instead of generating text. Every provider ships its own SDK and request shape, so you end up rewriting the same glue code for each one.

`judgy` is one standard interface in front of all of them. Declare the decision once and route it to whichever provider you choose, without writing a new integration each time.

- **Decision models only.** It is not a wrapper for generative LLMs.
- **Tiny and tree-shakable.** You ship only the providers you import.
- **TypeScript first.**

## Status

`0.0.1` is a name reservation. Watch or star the [GitHub repository](https://github.com/feuersteiner/judgy) to follow progress.

## License

[MIT](LICENSE)
