import { defineConfig } from '@vscode/test-cli';

export default defineConfig({
  files: 'out/tests/**/*.test.js',
  version: 'stable',
  workspaceFolder: './test-workspace',
  mocha: {
    ui: 'bdd',
    timeout: 20000
  }
});
