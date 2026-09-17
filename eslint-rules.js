const classSyntaxRestrictions = [
	{
		selector: 'PropertyDefinition[value.type="FunctionExpression"]',
		message: 'Use an arrow function for callable class fields.'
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
