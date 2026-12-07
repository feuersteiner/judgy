# judgy agent guide

- Read [README.md](README.md) for the public API first, then [spec.md](spec.md).
- `bun install`: install dependencies and the Git hooks.
- `bun run lint`: check formatting, then run ESLint.
- `bun run format`: format every file.
- `bun run check`: type-check, tests included.
- `bun run test`: run the tests. They never touch the network.
- `bun run build`: emit `dist/`. `prepack` runs it.
- Pre-commit formats, then runs `lint` and `check`. Pre-push runs `test`.
- No `src/`: the repository root is the library.
- `index.ts` exports values. `types.ts` exports types.
- One folder per concern, with `index.ts`, and `types.ts` when it has types.
- One folder per function under `functions/`, with `index.ts` and `doc.ts`.
- Providers are plain objects that follow their official API reference.
- Tests call only the public API, through the root `index.ts`.
- One test file per public function or provider, under `tests/`.
- Keep the code minimal: nothing the spec does not need.
- Docs check: `bun ~/dev/flintwich/skills/human-readable/check.ts README.md AGENTS.md`.
- ESLint holds the conventions. See [eslint-rules.js](eslint-rules.js).
