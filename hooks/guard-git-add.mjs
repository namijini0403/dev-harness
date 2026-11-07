#!/usr/bin/env node
// PreToolUse(Bash) 훅: git add -A / git add . / git add --all 차단.
// stdin으로 Claude Code 훅 JSON을 받는다. 차단 시 exit 2 + stderr 사유.
const deny = () => { process.stderr.write('일괄 staging 또는 해석 불가 입력 차단 — 명시 경로로 git add를 실행하세요. 이 훅은 보안 샌드박스가 아닙니다.\n'); process.exit(2); };
let raw = '';
process.stdin.on('error', deny);
process.stdin.on('data', (c) => { raw += c; if (raw.length > 65536) deny(); });
process.stdin.on('end', () => {
  let cmd = '';
  try {
    cmd = JSON.parse(raw)?.tool_input?.command;
    if (typeof cmd !== 'string') deny();
  } catch {
    deny();
  }
  // Conservative heuristic only: aliases, encoded commands and shell expansion need OS isolation.
  const normalized = cmd.replace(/["']/g, '');
  if (/\bgit(?:\.exe)?\b[^\n;&|]*\badd\b/i.test(normalized) &&
      /(?:^|\s)(?:-[A-Za-z]*[Au][A-Za-z]*|--all|--update|\.|\.\/|:\/|:\(top\)[^\s]*)(?=\s|$)|[*?]|\$|`/.test(normalized)) {
    process.stderr.write(
      'git add -A/. 금지 — 명시 경로만 add하라 (저작권 원본·비밀 파일 일괄 커밋 방지 규약)\n'
    );
    process.exit(2);
  }
  process.exit(0);
});
