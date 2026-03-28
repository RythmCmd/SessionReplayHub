module.exports = {
  extends: ['plugin:@newrelic/eslint-plugin-newrelic/recommended'],
  env: {
    browser: true,
    es2021: true,
  },
  parserOptions: {
    ecmaVersion: 2021,
    sourceType: 'module',
    ecmaFeatures: { jsx: true },
  },
};
