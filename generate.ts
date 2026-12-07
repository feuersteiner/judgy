import { docs } from './docs.ts';
import { description } from './package.json';

const functions = docs.map(({ signature, summary }) => `- ${signature}: ${summary}`).join('\n');
const readme = await Bun.file('README.md').text();
await Bun.write(
	'README.md',
	readme.replace(/## Functions\n[\s\S]*?\n(?=## )/, `## Functions\n\n${functions}\n\n`)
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
