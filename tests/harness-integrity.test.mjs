import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

// 문서가 가리키는 자동화·파일은 실재해야 한다 (유령 자동화 = 최악의 부패, harness-keeper §4)

test('every path in the README structure block exists', () => {
  const readme = readFileSync('README.md', 'utf8');
  const block = readme.split('## 구조')[1].split('```')[1];
  const paths = [...block.matchAll(/^([.\w/-]+?)\/?\s+#/gm)].map((m) => m[1].replace(/\/$/, ''));
  assert.ok(paths.length >= 8, 'structure block parsed');
  for (const p of paths) assert.ok(existsSync(p), `README names missing path: ${p}`);
});

test('skills named in the core template exist', () => {
  const core = readFileSync('CLAUDE.template.md', 'utf8');
  const names = new Set([...core.matchAll(/`(risk-review|harness-keeper|public-ai-ux|exposure-guard)` ?스킬|`(risk-review|harness-keeper|public-ai-ux|exposure-guard)`/g)].map((m) => m[1] ?? m[2]));
  assert.ok(names.size >= 4, 'skills referenced');
  for (const n of names) assert.ok(existsSync(`.claude/skills/${n}/SKILL.md`), `core names missing skill: ${n}`);
});

test('files the core template and bridge point to exist', () => {
  for (const p of ['docs/decisions/TEMPLATE.md', 'docs/dryforge-bridge.md', 'docs/DESIGN.md', '.claude/hooks/guard-bash.mjs', '.claude/hooks/guard-write.mjs', '.claude/hooks/run-node.sh', '.claude/hooks/guard-deploy.mjs', '.claude/hooks/exposure-check.mjs', '.claude/tools/exposure-probe.mjs', '.claude/tools/exposure-review-template.md', '.claude/tools/deploy-doc-template.md', 'scripts/check-shared.mjs', '.claude/tools/school-app-guard/UPSTREAM.json',
    '.claude/skills/public-ai-ux/verifiers/check-ledger.mjs', '.claude/skills/public-ai-ux/references/ledger-template.md']) {
    assert.ok(existsSync(p), p);
  }
});

test('design rationale no longer claims an install rule the README lacks', () => {
  const readme = readFileSync('README.md', 'utf8');
  assert.match(readme, /4분면/);
  assert.match(readFileSync('docs/DESIGN.md', 'utf8'), /README 설치 1단계/);
});
