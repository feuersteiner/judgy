import { readdirSync } from 'node:fs';
import path from 'node:path';

const maxCodeLines = 70;
const maxDirectoryFiles = 5;

/** @type {import('eslint').Rule.RuleModule} */
const fileLength = {
	meta: {
		schema: [],
		messages: {
			tooLong: `Keep at most ${maxCodeLines} lines of code per file. Move the implementation into a folder named after this file, one business step per file, and export the main function from its index.ts.`
		}
	},
	create: (context) => ({
		Program: (node) => {
			const { sourceCode } = context;
			const codeLines = new Set();
			for (const token of sourceCode.getTokens(node)) {
				const lastLine = token.loc.end.line - Number(token.loc.end.column === 0);
				for (let line = token.loc.start.line; line <= lastLine; line++) {
					if (!sourceCode.lines[line - 1].trim()) continue;
					codeLines.add(line);
					if (codeLines.size <= maxCodeLines) continue;
					const start = { line, column: 0 };
					context.report({ loc: { start, end: start }, messageId: 'tooLong' });
					return;
				}
			}
		}
	})
};

/** @type {import('eslint').Rule.RuleModule} */
const typeLocation = {
	meta: {
		schema: [],
		messages: { location: 'Declare types in the types.ts beside the code that uses them.' }
	},
	create: (context) => {
		if (path.basename(context.filename) === 'types.ts') return {};
		return {
			'TSInterfaceDeclaration, TSTypeAliasDeclaration': (node) =>
				context.report({ node, messageId: 'location' })
		};
	}
};

/** @type {import('eslint').Rule.RuleModule} */
const directoryFiles = {
	meta: {
		schema: [],
		messages: {
			tooMany: `{{count}} .ts files in this directory; keep at most ${maxDirectoryFiles}. Group related files into subdirectories by concern.`
		}
	},
	create: (context) => ({
		Program: (node) => {
			const names = readdirSync(path.dirname(context.filename));
			const count = names.filter((name) => name.endsWith('.ts')).length;
			if (count > maxDirectoryFiles)
				context.report({
					node,
					loc: { line: 1, column: 0 },
					messageId: 'tooMany',
					data: { count }
				});
		}
	})
};

/** @type {import('eslint').Rule.RuleModule} */
const comments = {
	meta: {
		schema: [{ type: 'object', properties: { jsdoc: { type: 'boolean' } } }],
		messages: {
			comment:
				'Delete the comment and let the names explain the code. Only a public function takes a JSDoc block, right above its declaration.'
		}
	},
	create: (context) => {
		const jsdoc = context.options[0]?.jsdoc;
		const { sourceCode } = context;
		const documented = new Set();
		return {
			':matches(ExportNamedDeclaration, PropertyDefinition, MethodDefinition, TSMethodSignature, TSPropertySignature):not([accessibility="private"])':
				(node) => documented.add(sourceCode.getCommentsBefore(node).at(-1)),
			'Program:exit': () => {
				for (const comment of sourceCode.getAllComments())
					if (
						!jsdoc ||
						!documented.has(comment) ||
						comment.type !== 'Block' ||
						!comment.value.startsWith('*')
					)
						context.report({ loc: comment.loc, messageId: 'comment' });
			}
		};
	}
};

export const localPlugin = {
	rules: {
		'file-length': fileLength,
		'type-location': typeLocation,
		'directory-files': directoryFiles,
		comments
	}
};

export const sharedRules = {
	'func-style': ['error', 'expression'],
	'arrow-body-style': ['error', 'as-needed'],
	curly: ['error', 'multi'],
	'no-else-return': ['error', { allowElseIf: false }],
	'no-lonely-if': 'error',
	'no-multiple-empty-lines': ['error', { max: 1, maxBOF: 0, maxEOF: 0 }],
	'no-unneeded-ternary': 'error',
	'no-useless-return': 'error',
	'object-shorthand': 'error',
	'no-restricted-syntax': [
		'error',
		{
			selector: 'MethodDefinition[kind="method"]',
			message: 'Use an arrow-function class field instead of a class method.'
		},
		{
			selector: 'PropertyDefinition[value.type="FunctionExpression"]',
			message: 'Use an arrow function for callable class fields.'
		}
	],
	'padding-line-between-statements': [
		'error',
		{ blankLine: 'never', prev: 'import', next: 'import' }
	],
	'@typescript-eslint/consistent-type-imports': [
		'error',
		{ prefer: 'type-imports', fixStyle: 'separate-type-imports' }
	],
	'@typescript-eslint/naming-convention': [
		'error',
		{ selector: 'enum', format: ['PascalCase'], suffix: ['Enum'] },
		{ selector: 'typeLike', format: ['PascalCase'] }
	]
};

export const typeScriptRules = {
	'local/file-length': 'error',
	'local/type-location': 'error',
	'local/directory-files': 'error',
	'local/comments': 'error',
	'@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
	'check-file/filename-naming-convention': [
		'error',
		{ '**/*.ts': '+([a-z])' },
		{ ignoreMiddleExtensions: true }
	],
	'check-file/folder-naming-convention': [
		'error',
		{ '{functions,providers,questions,requests,tests}/**/': 'KEBAB_CASE' }
	]
};
