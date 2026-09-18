# judgy agent guide

Read [README.md](README.md) for the public API before changing behavior.

## TypeScript layout

- Define object shapes with `interface` in the `types.ts` beside the code that uses them. Keep type aliases there too.
- Limit each `.ts` file to 70 lines of code. Blank lines and comments are excluded.
- When splitting `example.ts`, usually move the implementation into `example/` and export the main function from `example/index.ts`.
- When splitting TypeScript files, keep at most five `.ts` files in each directory. Group related files into subdirectories by concern.
- Name each `.ts` file with a single clear lowercase word.

ESLint enforces these rules (see [eslint-rules.js](eslint-rules.js)), along with arrow-function style, `import type` and the other code-style rules carried over from bref-ui.
