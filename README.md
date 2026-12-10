# dev-harness — frontier 모델용 얇은 개인 하네스

> **전제**: 주 사용 모델은 Fable·GPT-5.6급 최상위 coding agent다. 이런 모델은 조사·구현 전략·작업 분해·테스트 설계를 스스로 잘한다.
> 따라서 이 하네스는 **HOW를 규정하지 않는다.** 하네스가 책임지는 것은 여섯 가지뿐이다:
>
> 1. 무엇이 정본인가 (권위)
> 2. 무엇을 절대 깨뜨리면 안 되는가 (불변식)
> 3. 어떤 작업이 되돌리기 어려운가 (위험 구역)
> 4. 언제 사용자 판단이 필요한가 (에스컬레이션)
> 5. 완료를 무엇으로 증명하는가 (증거)
> 6. 무엇을 다음 세션까지 남기는가 (결정 로그)

## 구조

```
CLAUDE.template.md            # 코어 — 프로젝트 CLAUDE.md로 복사해 채움 (목표: 채워도 5천 토큰 이하)
docs/decisions/TEMPLATE.md    # 결정 로그 양식 (1결정 1파일, append-only, SUPERSEDED 마킹)
.claude/skills/risk-review/   # 고위험 작업 전용 독립 검증 (blind reviewer + late-bound probe)
.claude/skills/harness-keeper/# 하네스 부패 정리 (이력 분리·중복 통합·유령 자동화 검증)
.claude/skills/exposure-guard/# 공개 노출·봇·비용 방어 — 자료 주소 로그인 필수, robots.txt·404, GET 무비용, 유료 호출 하루 상한 (2026-12 학교 앱 사고에서 나온 기본값)
.claude/skills/public-ai-ux/  # 사용자 대면 AI 기능 — 공공 AI UI/UX 가이드라인(2026.11.20) 97개 기준, 의무 21개 증거 원장 + 검증기
.claude/hooks/                # 가드 훅 (settings.json에 기본 연결): 일괄 add·훅 우회·비밀값 하드코딩·깨진 AI 원장 커밋 차단, 강제 푸시·광역 삭제·파괴적 DB 명령·결정 기록 고쳐 쓰기는 사용자 확인, 배포 직전 robots.txt 없는 웹 앱·상한 없는 유료 API 호출 차단(exposure-check.mjs)
.claude/settings.json         # 가드 훅 연결 (기존 settings.json이 있으면 hooks 항목만 병합) — 배포 명령·MCP 배포 도구 직전 보안 점검 강제 포함
.claude/tools/                # 배포 전 보안 점검 엔진 (school-app-guard 원문, MIT, 해시 고정) + 데이터 사용 설문 템플릿 + 배포 후 비로그인 확인 도구(exposure-probe.mjs)·공개 노출 확인표 템플릿
docs/DESIGN.md                # 왜 이렇게 설계했는가 — 구 하네스 비판 + Dryforge/Veriloop 흡수·기각 근거
docs/dryforge-bridge.md       # (옵트인) Dryforge 플러그인 ready→go를 쓸 때의 결합 규약 — delta 마커·정본 매핑·공공 AI 스펙 편입
tests/                        # 훅·원장 검증기·하네스 참조 무결성 회귀 테스트 (node --test tests/*.test.mjs)
```

## 설치 (기존 프로젝트)

1. `CLAUDE.template.md`를 프로젝트 `CLAUDE.md`로 복사하고 채운다. **기존 CLAUDE.md가 두껍다면 먼저 전문을 `docs/decisions/archive-claude-md-<날짜>.md`로 커밋해 손실 0을 보장한 뒤**, 날짜 달린 항목을 `docs/decisions/`로 쪼갠다 (기계적 작업 — 서브에이전트 위임 적합).
   채울 때의 질문 규칙 (Dryforge migration 4분면 — 코드로 아는 것과 위험한 것을 구분):

   | 코드로 유추 가능? | 틀리면 위험? | 행동 |
   |---|---|---|
   | 예 | 아니오 | 스스로 채우고 마지막에 한 줄 확인 |
   | 예 | **예** | 유추를 제시하고 **깊게 확인** ("코드상 ○○로 보이는데 맞나? 틀리면 △△가 깨진다") |
   | 아니오 | **예** | **묻는다** — 비즈니스 규칙·보안 정책·잃으면 안 되는 데이터·이미 내린 결정 (불변식 §2·위험 구역 §3·결정 로그의 원천) |
   | 아니오 | 아니오 | 합리적 기본값, 질문 생략 |

   기존 문서의 서술 중 **사용자 결정으로 보이는 것은 코드와 어긋나도 지우지 말고 유효한지 묻는다** — 문서가 코드보다 의도를 더 정확히 담고 있을 수 있다(코어 §1 "코드는 의도의 증거가 아니다").
2. `docs/decisions/TEMPLATE.md`, `.claude/skills/{risk-review,harness-keeper,exposure-guard}` 복사. 사용자 대면 AI 기능이 있거나 계획돼 있으면 `.claude/skills/public-ai-ux`도 복사하고, `references/ledger-template.md` → `docs/public-ai-ux-compliance.md`, 코어 §4에 원장 검증기 한 줄.
3. `.claude/hooks/`와 `.claude/settings.json` 복사(기존 settings.json이 있으면 `hooks.PreToolUse` 두 항목만 병합). 동작 확인: `echo '{"tool_input":{"command":"git add -A"}}' | bash .claude/hooks/run-node.sh guard-bash.mjs` → 차단 메시지 + 종료코드 2. node를 못 찾는다는 메시지면 PATH 등록 또는 `HARNESS_NODE` 설정. 선택적인 `.git/hooks` 예시(대량 삭제 커밋 차단 등)는 `.claude/hooks/README.md`.
   배포 전 보안 점검: `.claude/tools/`도 복사한다. 학생·학교 데이터를 다루면 `.claude/tools/school-app-review-template.md` → `docs/school-app-review.md`(10문항, 모르면 `모름`). git push로 자동 배포되면 `.claude/hooks/deploy-gate.conf`에 `trigger:` 줄을 추가하고, CI 배포 job 앞에는 `node .claude/hooks/guard-deploy.mjs --ci`. 웹 앱이면 `.claude/tools/exposure-review-template.md` → `docs/exposure-review.md`(문항 + 로그인 없이 열려도 되는 주소의 공개 목록 + 점검할 주소 — 웹 앱인데 없으면 배포 차단)를 채우고, 배포 뒤 `node .claude/tools/exposure-probe.mjs <라이브 URL>`로 비로그인 노출을 확인한다(CI면 배포 job 뒤에). `railway up` 같은 올리는 배포는 커밋·push된 상태에서만 통과한다. git에서 뺀 배포 필수 파일(seed·`data/`·참조 SQLite DB 등)이 있으면 `.claude/tools/deploy-assets-template.md` → `docs/deploy-assets.md`에 적고 `railway up --no-gitignore`로 올린다(문서가 없으면 차단).
4. 코어 §3 위험 구역 표에 프로젝트 특화 항목(저장 키, 법적 게이트 등)을 추가.
5. (옵트인) 큰 빌드에 Dryforge 플러그인을 쓸 계획이면 `docs/dryforge-bridge.md`도 복사하고, 처음 쓰기 전에 `.dryforge/status.json` = `{ "initialized": true }` + `.gitignore`에 `.dryforge/` (코어 재생성 방지).

## 핵심 설계 (요약 — 근거는 docs/DESIGN.md)

- **코어는 "지금 유효한 규칙"만**: 이력은 `docs/decisions/`, 기준선 숫자는 스크립트 산출물. changelog가 헌법을 삼키면 세션마다 수만 토큰을 선소모한다 (math_mon 실측 5.8만).
- **위험 구역에만 개입**: 되돌리기 어려운 작업(§3 표)만 사용자 승인 + 독립 검증을 요구한다. 나머지는 모델 자율.
- **증거 기반 완료** (Dryforge에서 흡수): 평가 못 한 체크 = 실패. 부작용으로 통과 추론 금지. 자기보고 불신.
- **A=A 회피** (Dryforge/Veriloop에서 흡수): 고위험 변경의 검증자는 구현자의 추론을 보지 못한 신선한 컨텍스트여야 하고, 구현자가 예상 못 한 probe를 만든다.
- **규칙보다 실행 가능한 제약**: 반복 실패는 프롬프트 문장이 아니라 테스트/훅/CI로 승격한다. 공공 AI UI/UX 의무도 문장이 아니라 원장 검증기로 강제한다.
- **추측 사냥** (Dryforge에서 흡수): 큰·모호한 작업은 착수 전 가정을 4분면으로 분류해 "코드로 알 수 없고 틀리면 위험한 것"만 묻는다.
- **공개 표면은 기본이 닫힘** (2026-12 학교 앱 사고에서 흡수): 수집 봇이 공개 목록을 따라 GET만으로 유료 번역을 한 달간 일으켰고, 화면만 로그인 뒤이고 API는 열린 주소가 7곳 나왔다. 문장 대신 배포 전 차단(`exposure-check.mjs`)과 배포 후 실제 접속 확인(`exposure-probe.mjs`)으로 강제한다.
- **토큰 경제**: 대량·기계적 작업은 값싼 서브에이전트/codex에 위임 (fail-closed + 자기보고 불신 + 커밋은 메인). 위임 여부 자체는 모델 판단.

## 의도적으로 없는 것

- 고정 파이프라인 (planner→subagent→reviewer 강제) — 프론티어 모델의 판단을 깎는다 (Dryforge ready→go는 사용자가 원할 때만 쓰는 옵트인 — `docs/dryforge-bridge.md`)
- 8요소 브리프 강제, 모델 배정 매트릭스 — 위임 규약은 4줄이면 충분 (코어 §6)
- 모든 작업의 계획서·스펙 문서 강제 (Dryforge 3-doc) — 위험 구역 밖에서는 세리모니
- 신조어 체계 — 하네스 유지보수자(미래의 모델 포함)의 학습 비용
