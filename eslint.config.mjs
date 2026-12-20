import { defineConfig, globalIgnores } from 'eslint/config'
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals'
import typescriptEslint from '@typescript-eslint/eslint-plugin'
import reactPlugin from 'eslint-plugin-react'

export default defineConfig( [
  ...nextCoreWebVitals,
  globalIgnores( ['.next/**', 'out/**', 'build/**', 'build-script/**', 'next-env.d.ts'] ),
  {
    plugins : {
      '@typescript-eslint' : typescriptEslint,
      react                : reactPlugin,
    },
    rules : {
      '@typescript-eslint/no-unused-vars'  : 'error',
      '@typescript-eslint/no-explicit-any' : 'warn',

      'key-spacing' : [
        'error',
        { align : 'colon', beforeColon : true, afterColon : true },
      ],

      'brace-style'     : 'error',
      'indent'          : ['error', 2],
      'comma-spacing'   : ['error', { before : false, after : true }],
      'space-in-parens' : ['error', 'always'],

      'padding-line-between-statements' : [
        'error',
        { blankLine : 'always', prev : 'var', next : 'return' },
      ],

      'newline-before-return'   : 'error',
      'object-curly-spacing'    : ['error', 'always'],
      'no-console'              : 'error',
      'no-multiple-empty-lines' : ['error', { max : 1, maxEOF : 0 }],

      'react/react-in-jsx-scope'           : 'off',
      'react/jsx-max-props-per-line'       : [1, { maximum : 1 }],
      'react/jsx-closing-bracket-location' : 1,
    },
  },
] )
