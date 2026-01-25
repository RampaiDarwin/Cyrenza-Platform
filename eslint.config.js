import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { globalIgnores } from 'eslint/config'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    rules: {
      // Warn about 'any' type usage to encourage gradual improvement
      '@typescript-eslint/no-explicit-any': 'warn',
      // Allow unused vars with underscore prefix
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      
      // ========================================
      // DESIGN SYSTEM RULES
      // Prevent hardcoded colors in favor of design tokens
      // ========================================
      'no-restricted-syntax': [
        'warn',
        {
          // Catch hex colors in template literals and strings
          selector: 'Literal[value=/^#[0-9a-fA-F]{3,8}$/]',
          message: '🎨 Design System: Use design tokens instead of hardcoded hex colors. See docs/design-tokens.md',
        },
        {
          // Catch Tailwind arbitrary values like [#FFFFFF] or [#121212]
          selector: 'Literal[value=/\\[#[0-9a-fA-F]{3,8}\\]/]',
          message: '🎨 Design System: Use design tokens instead of Tailwind arbitrary color values. See docs/design-tokens.md',
        },
        {
          // Catch blue colors which are forbidden in Cyrenza
          selector: 'Literal[value=/(^|\\s)(blue-|border-blue|bg-blue|text-blue)/]',
          message: '🎨 Design System: Blue colors are not part of the Cyrenza palette. See docs/design-tokens.md',
        },
      ],
    },
  },
])
