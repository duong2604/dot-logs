import baseConfig from '@dotlogs/eslint-config/eslint-base.config.mjs';

// packages/ui is a plain React component library, not a Next.js app — it deliberately
// does not extend eslint-next.config.mjs (the @next/eslint-plugin-next "core-web-vitals"
// rules expect a pages/app router directory and warn noisily without one). `baseConfig`
// already includes typescript-eslint's recommended rules; layering `strict` on top here
// would import a second `typescript-eslint` module instance and conflict with the one
// pulled in transitively via @dotlogs/eslint-config.
export default [
  ...baseConfig,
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
