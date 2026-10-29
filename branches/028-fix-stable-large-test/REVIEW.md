# 028 북마크 2000개 시험 안정화
상태: 병합 가능

## A 1차

- 대상 커밋: 6d1260e (리뷰: 서브 에이전트)
- R별 판정
  - R1 참: redraw.spec.ts:5-7 `openGallery`의 `timeout`이 `toBeVisible({ timeout })`로, 2,000개 시험만 30_000(:151), 다른 5개 호출은 기본. 시험 전체 제한과의 관계는 ISSUE-001.
  - R2 참: repeat-each 12 모두 통과(각 1.7~2.4초).
  - R3 참: `npm run check` exit 0, e2e 88 passed.
- 실행한 확인
  - 다시 읽기: ISSUE-001을 고친 DESIGN.md(R 3개)를 다시 읽음, 변경 표 경로 tests/e2e/redraw.spec.ts·docs/HANDOFF.md
  - diff: `git diff main...6d1260e --name-status` → 기록 3개, docs/HANDOFF.md, tests/e2e/redraw.spec.ts(변경 표 모두 있음). `git diff main...6d1260e` → src 변경 없음.
  - 빌드·시험: `npm run check 2>&1 | tail -40` → exit 0, 88 passed (3.0m). `npx playwright test tests/e2e/redraw.spec.ts -g "thousands" --repeat-each 12 2>&1 | tail -20` → 12 passed (28.2s).
  - 경계 값: `timeout` 생략 → 기본 5초 → 전체 e2e 통과. 30_000 → 최대 30초 → 매번 약 1.8초에 통과. 0·음수·정수 아님 → 호출이 상수 두 가지뿐이라 해당 없음.
  - 실행·검증 명령: §17이 package.json scripts와 맞음.
  - A 확인: `git diff --name-only 6d1260e HEAD -- . ':!branches/'` → 비어 있음
- 발행한 ISSUE: ISSUE-001(권고)

## 최종 확인

대상 커밋: 6d1260e

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
