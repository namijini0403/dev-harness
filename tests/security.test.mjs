import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
const run = input => spawnSync(process.execPath, ['hooks/guard-git-add.mjs'], { input, encoding: 'utf8' });
test('invalid hook input fails closed without echoing input', () => {
  const r = run('private-input'); assert.equal(r.status, 2); assert.ok(!r.stderr.includes('private-input'));
});
test('bulk staging variants are blocked', () => {
  for (const command of ['git add -A', 'git add .', 'git -C repo add --all', 'git add --force .', 'git add "*"', 'git add -u', 'git add -- :/']) {
    assert.equal(run(JSON.stringify({tool_input:{command}})).status, 2, command);
  }
});
test('explicit paths and unrelated commands allowed', () => {
  for (const command of ['git add README.md hooks/guard-git-add.mjs', 'git status --short']) assert.equal(run(JSON.stringify({tool_input:{command}})).status, 0);
});
