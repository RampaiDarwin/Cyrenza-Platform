import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypeScript from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTypeScript,
  {
    rules: {
      // The marketing site is not compiled with the experimental React Compiler.
      'react-hooks/immutability': 'off',
      'react-hooks/incompatible-library': 'off',
      'react-hooks/preserve-manual-memoization': 'off',
      'react-hooks/refs': 'off',
      'react-hooks/set-state-in-effect': 'off',
      // Content-heavy legal and editorial pages deliberately use natural prose.
      'react/no-unescaped-entities': 'off',
      // Several marketing illustrations and CMS assets are runtime-resolved.
      '@next/next/no-img-element': 'off',
      '@next/next/next-script-for-ga': 'off',
    },
  },
  globalIgnores(['.next/**', 'dist/**', 'next-env.d.ts']),
]);
