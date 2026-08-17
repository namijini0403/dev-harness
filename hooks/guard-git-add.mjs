#!/usr/bin/env node
// PreToolUse(Bash) 훅: git add -A / git add . / git add --all 차단.
// stdin으로 Claude Code 훅 JSON을 받는다. 차단 시 exit 2 + stderr 사유.
let raw = '';
process.stdin.on('data', (c) => (raw += c));
process.stdin.on('end', () => {
  let cmd = '';
  try {
    cmd = JSON.parse(raw)?.tool_input?.command ?? '';
  } catch {
    process.exit(0); // 파싱 실패 시 통과 (fail-open: 훅 오류가 작업을 막지 않게)
  }
  if (/git\s+add\s+(?:-A\b|--all\b|\.(?:\s|$))/.test(cmd)) {
    process.stderr.write(
      'git add -A/. 금지 — 명시 경로만 add하라 (저작권 원본·비밀 파일 일괄 커밋 방지 규약)\n'
    );
    process.exit(2);
  }
  process.exit(0);
});
