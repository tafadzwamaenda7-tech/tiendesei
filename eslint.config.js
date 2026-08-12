const { defineConfig, globalIgnores } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const eslintPluginPrettierRecommended = require('eslint-plugin-prettier/recommended');

module.exports = defineConfig([
  globalIgnores(['dist/*', '.expo/*', 'coverage/*', 'node_modules/*', 'tsc-output.txt']),
  expoConfig,
  {
    rules: {
      // react-hooks/refs (React 19 compiler rules) flag the documented React Native
      // Animated pattern `useRef(new Animated.Value()).current` as an error, which is
      // the standard, supported way to hold an Animated.Value for the component
      // lifetime. Disabling here to avoid ~100 false positives across the app.
      'react-hooks/refs': 'off',
      // react/no-unescaped-entities is a web-DOM rule: React Native's <Text> does not
      // decode HTML entities, so the suggested `&apos;`/`&quot;` fixes would render
      // literally and corrupt user-facing copy. Not applicable to React Native.
      'react/no-unescaped-entities': 'off',
      // React 19 compiler-era advisory rules. These flag long-standing, idiomatic
      // patterns (deriving state from props in effects, mock/random render values,
      // manual memoization the compiler cannot preserve). Kept as warnings so they
      // stay visible without failing the build.
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/purity': 'warn',
      'react-hooks/preserve-manual-memoization': 'warn',
    },
  },
  {
    ...eslintPluginPrettierRecommended,
    rules: {
      // Force endOfLine so the prettier plugin agrees with .prettierrc's
      // "endOfLine": "crlf" (the repo is CRLF). Without this the plugin resolves
      // the default 'lf' and flags a "Delete `␍`" error on every line.
      'prettier/prettier': ['error', { endOfLine: 'crlf' }],
    },
  },
]);
