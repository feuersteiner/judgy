import { readdirSync } from 'node:fs';
import path from 'node:path';

const classSyntaxRestrictions = [
	{
		selector: 'PropertyDefinition[value.type="FunctionExpression"]',
		message: 'Use an arrow function for callable class fields.'
	}
];

const typeLocationRestrictions = [
	{
		selector: 'TSInterfaceDeclaration',
		message: 'Define interfaces in the types.ts beside the code that uses them.'
	},
	{
		selector: 'TSTypeAliasDeclaration',
		message: 'Define type aliases in the types.ts beside the code that uses them.'
	}
];

export const sharedRules = {
	'func-style': ['error', 'expression'],
	curly: ['error', 'multi'],
	'no-multiple-empty-lines': ['error', { max: 1, maxBOF: 0, maxEOF: 0 }],
	'no-restricted-syntax': ['error', ...classSyntaxRestrictions],
	'padding-line-between-statements': [
		'error',
		{ blankLine: 'never', prev: 'import', next: 'import' }
	],
	'@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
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

export const typeLocationRules = {
	'no-restricted-syntax': ['error', ...classSyntaxRestrictions, ...typeLocationRestrictions]
};

const maxDirectoryFiles = {
	meta: {
		type: 'suggestion',
		schema: [{ type: 'object', properties: { max: { type: 'integer', minimum: 1 } } }]
	},
	create: (context) => ({
		Program: (node) => {
			const max = context.options[0]?.max ?? 5;
			const directory = path.dirname(context.filename);
			const count = readdirSync(directory).filter((name) => name.endsWith('.ts')).length;
			if (count > max)
				context.report({
					node,
					loc: { line: 1, column: 0 },
					message: `${count} .ts files in this directory; keep at most ${max}. Group related files into subdirectories by concern.`
				});
		}
	})
};

export const judgyPlugin = { rules: { 'max-directory-files': maxDirectoryFiles } };

export const typeScriptRules = {
	'max-lines': ['error', { max: 70, skipBlankLines: true, skipComments: true }],
	'check-file/filename-naming-convention': [
		'error',
		{ '**/*.ts': '+([a-z])' },
		{ ignoreMiddleExtensions: true }
	],
	'check-file/folder-naming-convention': [
		'error',
		{ '{providers,questions,requests,functions,tests}/**/': 'KEBAB_CASE' }
	],
	'judgy/max-directory-files': ['error', { max: 5 }]
};
