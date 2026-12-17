import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import docusaurus from '@docusaurus/eslint-plugin';
import globals from 'globals';

export default tseslint.config(
  {
    ignores: ['build/', '.docusaurus/', 'src/data/talks.json', 'node_modules/'],
  },
  {
    files: ['src/**/*.{ts,tsx}', '*.ts'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      react.configs.flat.recommended,
      react.configs.flat['jsx-runtime'],
      reactHooks.configs.flat.recommended,
      jsxA11y.flatConfigs.recommended,
    ],
    plugins: {'@docusaurus': docusaurus},
    languageOptions: {globals: globals.browser},
    settings: {react: {version: 'detect'}},
    rules: {
      '@docusaurus/no-html-links': 'error',
      '@docusaurus/prefer-docusaurus-heading': 'error',
    },
  },
  {
    files: ['plugins/**/*.js'],
    extends: [js.configs.recommended],
    languageOptions: {sourceType: 'commonjs', globals: globals.node},
  },
  {
    files: ['workers/**/*.ts'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    languageOptions: {globals: globals.serviceworker},
  },
  {
    files: ['scripts/**/*.mjs', 'workers/**/*.mjs'],
    extends: [js.configs.recommended],
    languageOptions: {sourceType: 'module', globals: globals.node},
  },
);
