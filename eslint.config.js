import js from '@eslint/js';

export default [
  {
    ignores: ['node_modules/**'],
  },

  js.configs.recommended,

  {
    rules: {
      'no-unused-vars': [
        'warn',
        {
          args: 'all',
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
        },
      ],

      'no-console': 'warn',
    },
  },
];
