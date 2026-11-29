/// <reference types="vitest/config" />
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Testers reach the preview through ngrok (see CLAUDE.md).
const allowedHosts = ['.ngrok-free.app']

// @dna/ui-library is referenced from its local checkout, not installed from npm.
// It lives in the dna-codes-platform pnpm workspace and exports TypeScript
// source, so Vite compiles it alongside the app. Keep the path in sync with
// tsconfig.json "paths".
const uiLibrary = fileURLToPath(
  new URL('../../dna-codes/dna-codes-platform/packages/ui-library/', import.meta.url),
)

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^@dna\/ui-library$/, replacement: `${uiLibrary}src/index.ts` },
      { find: /^@dna\/ui-library\/styles\.css$/, replacement: `${uiLibrary}src/styles/tokens.css` },
    ],
    // One React for the app and the library (the library has its own node_modules).
    dedupe: ['react', 'react-dom'],
  },
  server: { allowedHosts, fs: { allow: ['.', uiLibrary] } },
  preview: { allowedHosts },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
