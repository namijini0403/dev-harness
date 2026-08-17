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
hooks/                        # 프롬프트 규칙의 기계적 승격 예시 (git add -A 차단 등)
docs/DESIGN.md                # 왜 이렇게 설계했는가 — 구 하네스 비판 + Dryforge/Veriloop 흡수·기각 근거
```

## 설치 (기존 프로젝트)

1. `CLAUDE.template.md`를 프로젝트 `CLAUDE.md`로 복사하고 채운다. **기존 CLAUDE.md가 두껍다면 먼저 전문을 `docs/decisions/archive-claude-md-<날짜>.md`로 커밋해 손실 0을 보장한 뒤**, 날짜 달린 항목을 `docs/decisions/`로 쪼갠다 (기계적 작업 — 서브에이전트 위임 적합).
2. `docs/decisions/TEMPLATE.md`, `.claude/skills/{risk-review,harness-keeper}` 복사.
3. `hooks/`에서 필요한 것만 `.claude/settings.json`·`.git/hooks/`에 병합.
4. 코어 §3 위험 구역 표에 프로젝트 특화 항목(저장 키, 법적 게이트 등)을 추가.

## 핵심 설계 (요약 — 근거는 docs/DESIGN.md)

- **코어는 "지금 유효한 규칙"만**: 이력은 `docs/decisions/`, 기준선 숫자는 스크립트 산출물. changelog가 헌법을 삼키면 세션마다 수만 토큰을 선소모한다 (math_mon 실측 5.8만).
- **위험 구역에만 개입**: 되돌리기 어려운 작업(§3 표)만 사용자 승인 + 독립 검증을 요구한다. 나머지는 모델 자율.
- **증거 기반 완료** (Dryforge에서 흡수): 평가 못 한 체크 = 실패. 부작용으로 통과 추론 금지. 자기보고 불신.
- **A=A 회피** (Dryforge/Veriloop에서 흡수): 고위험 변경의 검증자는 구현자의 추론을 보지 못한 신선한 컨텍스트여야 하고, 구현자가 예상 못 한 probe를 만든다.
- **규칙보다 실행 가능한 제약**: 반복 실패는 프롬프트 문장이 아니라 테스트/훅/CI로 승격한다.
- **토큰 경제**: 대량·기계적 작업은 값싼 서브에이전트/codex에 위임 (fail-closed + 자기보고 불신 + 커밋은 메인). 위임 여부 자체는 모델 판단.

## 의도적으로 없는 것

- 고정 파이프라인 (planner→subagent→reviewer 강제) — 프론티어 모델의 판단을 깎는다
- 8요소 브리프 강제, 모델 배정 매트릭스 — 위임 규약은 4줄이면 충분 (코어 §6)
- 모든 작업의 계획서·스펙 문서 강제 (Dryforge 3-doc) — 위험 구역 밖에서는 세리모니
- 신조어 체계 — 하네스 유지보수자(미래의 모델 포함)의 학습 비용
