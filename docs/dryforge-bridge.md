# Dryforge 결합 규약 (옵트인 — 큰·모호한 신규 빌드 전용)

> dev-harness는 Dryforge의 **원리**(권위 분리·증거 바닥·위험 비례·A=A 회피·4분면 질문)를 코어에 상시 흡수했다(`docs/DESIGN.md` §2). 이 문서는 그 위에 **Dryforge 플러그인 자체(ready → go)를 쓰기로 했을 때**의 결합 계약이다. 상시 파이프라인이 아니다 — 위험 구역 밖 작은 작업에 쓰면 그 자체가 DESIGN.md가 기각한 세리모니다.
> 플러그인 규칙과 이 문서가 어긋나면 **이 문서가 이긴다**(플러그인은 범용, 코어는 이 프로젝트의 하네스).

## 1. 언제 쓰나

- **쓴다**: 사용자가 명시적으로 원할 때 + 작업이 새 서브시스템·다단계·의도가 아직 흐린 대형 빌드일 때. 모델은 "의도를 먼저 문서로 확정하고 승인받은 뒤 구현할까요?"로 **권하기만** 한다(플러그인 스킬은 `disable-model-invocation` — 스스로 발동하지 않는다).
- **안 쓴다**: 버그 1건·리팩터링·문구·스타일·이미 의도가 분명한 기능. 코어 §3 위험 구역 판단과 risk-review가 이미 그 몫을 한다.

## 2. 설치 (사용자 수준 플러그인 — repo에 원문을 넣지 않는다)

```text
/plugin marketplace add dryforge-ai/dryforge-plugin
/plugin install dryforge@dryforge
```

- **v1.3.10 이상**을 쓴다. 그 이전 버전은 스킬 실행 중 Bash·Edit·Write를 권한 프롬프트 없이 사전 승인한다(`allowed-tools`). v1.3.10부터 `Read, Grep, Glob`만 — 편집·명령은 사용자 권한 설정을 따른다.
- 자동 업데이트는 끈 채로 둔다(기본값). 갱신은 사용자가 요청할 때만, 변경분을 읽고(외부 네트워크·숨은 지시·파괴적 git 패턴) 이 문서의 전제(§3 마커·§4 매핑)가 여전히 맞는지 확인한 뒤 — 서드파티 스킬은 공급망이다.
- 검증 기준 버전: v1.3.11 (2026-11-29, commit `07f092a`).

## 3. 절대 규칙: delta 전용 — 코어를 재생성시키지 않는다

go의 **first cycle** 분기는 CLAUDE.md/AGENTS.md와 `docs/` 전체를 새로 만들거나 재작성한다. 이 프로젝트에는 이미 하네스(CLAUDE.md + `docs/decisions/`)가 있다.

- 처음 쓰기 전에 프로젝트 루트에 `.dryforge/status.json` = `{ "initialized": true }`를 만들고 `.gitignore`에 `.dryforge/`를 넣는다. 이 마커가 있어야 ready/go가 **delta**로 돈다(기존 하네스를 읽기만 함).
- 마커 없이 first-cycle 생성을 하려 하면 **멈추고 사용자에게 보고**한다.
- `.dryforge/`(3-doc·아카이브·worktree)는 작업 스크래치패드다. 지속 기억은 CLAUDE.md + `docs/decisions/`.

## 4. 겹치는 개념의 정본 (dev-harness가 이긴다)

| 개념 | Dryforge | dev-harness 정본 |
|---|---|---|
| 권위 순서 | spec > plan > code | 코어 §1 — 사용자 결정(`docs/decisions/`) > 불변식 > 스펙 > 코드. 충돌은 질문 |
| 결정 기록 | `docs/tracking/decisions/NNNN-*.md` (ADR) | **`docs/decisions/YYYY-MM-DD-슬러그.md`** (1결정 1파일, SUPERSEDED 체인, 템플릿 `TEMPLATE.md`). ADR 트리를 따로 만들지 않는다 |
| 증거 바닥·완료 | captured exit codes, completion gate, runtime smoke | 코어 §4 게이트 명령 그대로. "평가 못 한 체크 = 실패" |
| 독립 검증 | spec-review·final review (fresh subagent) | 일반 태스크는 go의 리뷰를 그대로 쓰되, 코어 §3 **최고 등급(비가역+광역)** 변경은 추가로 `risk-review`(blind + late-bound probe) |
| 되돌리기 어려운 작업 | 암묵 | 코어 §3 표 — 파이프라인 중에도 착수 전 승인 |
| 위임 | wave·worktree 병렬 | 코어 §6 위임 4규약(커밋은 메인·경계·fail-closed·자기보고 불신)과 양립. 둘 다 적용 |

## 5. go 9단계(harness update) 문서 매핑

go의 delta는 Dryforge 레이아웃 문서를 "변경 범위만" 갱신하려 한다. 이 프로젝트에 없는 레이아웃은 **만들지 않고** 매핑한다:

| Dryforge가 갱신하려는 것 | 여기서 할 일 |
|---|---|
| `docs/tracking/decisions/` | `docs/decisions/YYYY-MM-DD-*.md` 새 파일 (사용자 결정만 — 구현 세부 선택은 결정 로그 대상 아님) |
| `docs/tracking/status.md` | 마스터플랜이 있으면 그 상태판, 없으면 만들지 않음 |
| `docs/tracking/findings.md` | `docs/USER-TODO.md` 한 줄 (범위 밖 발견 + 이유) |
| `engineering-notes.md` | 코어 §8 "지금 유효한 포인터"에 한 줄(3줄 상한) 또는 관련 결정 파일 |
| `architecture.md` 등 도메인 문서 | 대응 문서가 이미 있으면 범위 한정 갱신, 없으면 만들지 않음 |
| 모듈 `AGENTS.md`·CLAUDE.md 내비게이션 트리 | 만들지 않음. CLAUDE.md 수정은 §2 불변식 한 줄·§8 포인터 한 줄 외에는 사용자 승인 |

최종 리뷰(go 10단계) 브리프에는 "하네스 기준 = 이 표 + 코어 CLAUDE.md 구조 (Dryforge `harness-review.md`의 파일 목록 아님)"를 명시한다.

## 6. 공공 AI UI/UX 가이드라인 (AI 기능이 든 빌드)

go의 spec-review는 **스펙 요구사항 + diff만** 본다. 가이드라인 의무가 검사되려면 ready에서 스펙에 들어가야 한다:

1. ready ELICIT: `public-ai-ux` §0으로 적용 판단. 운영 기관·AI 없이 이용하는 경로·담당자 연결·권리 구제 담당 기관·학습 활용 여부·미채택 권고 사유는 **사용자 질문**으로 닫는다(지어낼 수 없는 값).
2. ready SPEC: 의무 21개(해당없음이면 사유) + 해당 필수를 **코드가 붙은 요구사항**으로. 예: "`[UJ 3-2-d]` 처리 상태 변화는 `role=status`로 보조기술에 알리고 포커스를 옮기지 않는다."
3. ready PLAN: 공통 장치(AI 결과 래퍼·상시 고지/대체 경로·상태 영역·동의 저장소·민감정보 탐지기)를 앞 wave에.
4. go completion gate: 코어 §4 명령에 `node .claude/skills/public-ai-ux/verifiers/check-ledger.mjs` 포함(없으면 이번 주기에 원장 생성 + §4에 한 줄 추가).
5. go final review: `public-ai-ux` §5 체크리스트 + 원장 경로를 브리프에. 의무 미충족 = blocking.
