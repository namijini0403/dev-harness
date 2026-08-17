# hooks — 프롬프트 규칙의 기계적 승격

문서 규칙은 잊히지만 훅은 잊혀도 강제된다. 아래는 실사고에서 나온 승격 예시 — 프로젝트의 `.claude/settings.json`에 병합해 쓴다.

## 1. `git add -A` / `git add .` 차단 (PreToolUse)

저작권 원본·비밀 파일이 일괄 add로 커밋되는 사고 방지. (math_mon 실규약의 승격형)

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "node <하네스경로>/hooks/guard-git-add.mjs"
          }
        ]
      }
    ]
  }
}
```

`guard-git-add.mjs`는 stdin JSON의 `tool_input.command`에 `git add -A`·`git add .`·`git add --all`이 있으면 exit 2(차단)로 응답한다. 동봉된 스크립트 참조.

## 2. 대량 삭제 커밋 차단 (pre-commit, git 훅)

다른 세션의 git 조작으로 워킹트리 tracked 파일이 대량 삭제된 상태(math_mon에서 971개 파일 실사고)를 그대로 커밋하는 것을 차단.

```sh
#!/bin/sh
# .git/hooks/pre-commit
DELETED=$(git diff --cached --diff-filter=D --name-only | wc -l)
if [ "$DELETED" -gt 50 ]; then
  echo "커밋 차단: 삭제 파일 $DELETED 개 — 의도한 삭제인지 확인 필요 (git ls-files -d)" >&2
  exit 1
fi
```

## 3. 커밋 메시지 큰따옴표 검사 (commit-msg) — PowerShell 인자 깨짐 예방

```sh
#!/bin/sh
grep -q '"' "$1" && { echo '커밋 메시지에 큰따옴표 금지 (PowerShell 인자 깨짐)' >&2; exit 1; } || exit 0
```

## 원칙

- 훅을 문서에 서술하면 **반드시 실재해야 한다.** "자동정리 훅이 지운다"고 적어놓고 훅이 없는 상태가 최악의 부패다 (harness-keeper §4가 점검).
- 훅은 차단 사유를 한 줄로 설명해야 한다 — 미래의 모델이 훅과 싸우지 않고 우회로(명시 경로 add 등)를 찾게.
