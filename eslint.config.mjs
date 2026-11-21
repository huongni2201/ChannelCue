// Boundary rules from docs/architecture/README.md. Later blocks override earlier ones per file,
// so each block targets a disjoint set of files.
import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

const restrict = (message, patterns, paths = []) => [
  'error',
  { paths: paths.map((name) => ({ name, message })), patterns: [{ group: patterns, message }] },
];

export default tseslint.config(
  { ignores: ['**/dist/**', '**/out/**', '**/node_modules/**', 'docs/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { files: ['apps/desktop/src/renderer/**/*.{ts,tsx}'], ...reactHooks.configs.flat.recommended },
  {
    files: ['apps/desktop/src/renderer/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': restrict(
        'The renderer reaches the OS only through window.channelCue (ADR-0012).',
        ['node:*', '**/main/**', '**/preload/**'],
        ['electron', 'fs', 'path', 'child_process'],
      ),
    },
  },
  {
    files: ['packages/**/*.ts'],
    rules: {
      'no-restricted-imports': restrict('packages/* must not depend on apps/* (ADR-0001).', [
        '**/apps/**',
        '@channelcue/backend',
      ]),
    },
  },
  {
    files: ['apps/workers/**/*.ts'],
    rules: {
      'no-restricted-imports': restrict(
        'Workers talk to the backend only via /api/v1/worker (ADR-0004).',
        ['**/backend/**', '@channelcue/backend'],
        ['pg'],
      ),
    },
  },
  {
    files: ['apps/backend/src/modules/*/domain/**/*.ts'],
    rules: {
      'no-restricted-imports': restrict(
        'domain/ is plain TypeScript: only domain/ and @channelcue/contracts (ADR-0002).',
        ['@nestjs/*', '**/application/**', '**/infrastructure/**', 'googleapis'],
        ['pg'],
      ),
    },
  },
  {
    files: ['apps/backend/src/modules/*/application/**/*.ts'],
    rules: {
      'no-restricted-imports': restrict(
        'application/ reaches infrastructure through ports only (ADR-0002).',
        ['**/infrastructure/**', 'googleapis'],
        ['pg'],
      ),
    },
  },
);
