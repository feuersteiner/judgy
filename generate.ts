import { docs } from './docs.ts';
import { description } from './package.json';

const section = /## Functions\n[\s\S]*?\n(?=## )/;
const readme = await Bun.file('README.md').text();
if (!section.test(readme)) throw new Error('README.md needs a Functions section before another.');

const functions = docs.map(({ signature, summary }) => `- ${signature}: ${summary}`).join('\n');
await Bun.write(
	'README.md',
	readme.replace(section, () => `## Functions\n\n${functions}\n\n`)
);

const reference = docs.map(({ signature, summary, returns, examples }) =>
	[
		`## ${signature}`,
		summary,
		`Returns: ${returns}`,
		...examples.map(({ code, result }) => `${code}\n// ${result}`)
	].join('\n\n')
);
await Bun.write('llms.txt', `${['# judgy', description, ...reference].join('\n\n')}\n`);
