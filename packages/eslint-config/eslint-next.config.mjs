import next from '@next/eslint-plugin-next';
import tsEslint from 'typescript-eslint';
import baseConfig from './eslint-base.config.mjs';

const tsConfig = tsEslint.configs.strict;

export default [
  ...baseConfig,
  ...tsConfig,
  next.configs['core-web-vitals'],
  {
    languageOptions: {
      globals: {
        React: true,
        JSX: true,
      },
    },
    rules: {
      '@typescript-eslint/array-type': 'off',
      '@typescript-eslint/consistent-type-definitions': 'off',
      '@typescript-eslint/no-empty-function': 'off',
    },
  },
];
