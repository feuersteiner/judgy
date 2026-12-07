import { docs } from './docs.ts';

const section = /## Functions\n[\s\S]*?\n(?=## )/;
const readme = await Bun.file('README.md').text();
if (!section.test(readme)) throw new Error('README.md needs a Functions section before another.');
const swap = (body: string) => readme.replace(section, () => `## Functions\n\n${body}\n\n`);
const fence = (lines: readonly string[]) => ['```ts', ...lines, '```'].join('\n');

const setup = [
	"import { bool, choice } from 'judgy';",
	"const tickets = { t1: 'The mug arrived cracked.', t2: 'Love it!', t3: 'Site is down!' };",
	"const email = '… Guaranteed to double your conversions in 30 days. …';"
];
const reference = docs.map(({ signature, summary, returns, examples }) =>
	[
		`### ${signature}`,
		summary,
		`Returns: ${returns}`,
		fence(examples.flatMap(({ code, result }) => [code, `// ${result}`]))
	].join('\n\n')
);

await Bun.write('llms.txt', swap(['The examples use:', fence(setup), ...reference].join('\n\n')));
const lines = docs.map(
	({ signature, summary }) => `- ${signature}: ${summary.replace(/\. .*/, '.')}`
);
const more =
	"`llms.txt` is this README plus each function's full doc. `judgy/docs` exports those docs.";
await Bun.write('README.md', swap([...lines, '', more].join('\n')));
