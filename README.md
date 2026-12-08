# 💅 judgy

A tiny, zero-dependency router for System 1 decision models.

[![npm](https://img.shields.io/npm/v/judgy?logo=npm)](https://www.npmjs.com/package/judgy)
[![Discord](https://img.shields.io/badge/Discord-Join-5865F2?logo=discord&logoColor=white)](https://discord.gg/kESK4bgEPW)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

```sh
npm install judgy
```

## Run

```ts
import { context, createJudgy, question } from 'judgy';

const judgy = createJudgy().jev(process.env.TYPESAFE_AI_API_KEY ?? '', 'jev-latest');

const ticket = context().text('The mug arrived with a big crack. I need a replacement by Friday.');

const answers = await judgy.run(ticket, [
	question('damaged').ask('Does the customer report a damaged item?').bool(),
	question('action').ask('What should we do?').choice('approve', 'reject', 'escalate'),
	question('urgency').ask('How urgent is this?').score(['This week.', 'Today.', 'Within the hour.'])
]);

if (answers.damaged.ok) answers.damaged.value; // boolean
if (answers.action.ok) answers.action.value; // 'approve' | 'reject' | 'escalate'
if (answers.urgency.ok) answers.urgency.value; // 0 to 2
```

## Providers

```ts
createJudgy().jev(key, 'jev-latest'); // Jev, by TypeSafe
createJudgy().luna(key, 'gpt-6-luna'); // GPT Luna decisions, by OpenAI
createJudgy().google(key, 'gemini-decision-1'); // Gemini decisions, by Google
createJudgy().clef(key, 'clef', accountId); // Clef, on Cloudflare Workers AI
```

## License

[MIT](LICENSE).

Built by [@feuersteiner](https://github.com/feuersteiner) with [@mlgxiii](https://github.com/mlgxiii).
