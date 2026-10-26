# 017 북마크가 바뀔 때 다시 그리기 줄이기
상태: A 작업

## A 1차

대상 커밋: 5f3dd11 (리뷰: 서브 에이전트)

R별 판정:
- R1 참: redraw.spec 1번(이름 바꾼 카드만 새로, 유튜브 썸네일 카드는 같은 요소), E4 주소 변경도 그 카드만.
- R2 참: redraw.spec 1번(생성·이동·삭제), E4 폴더 안으로 옮김.
- R3 거짓: 수가 바뀌면 다시 만들고 안의 이름만 바뀌면 그대로는 redraw.spec 2번으로 맞음. 그러나 폴더 이름이 바뀌었는데 타일을 다시 만들지 않아 틀린 이름이 남는 경우가 있음(ISSUE-001).
- R4 참: redraw.spec 3번, E4 검색 화면 전환에서 기존 카드 재사용·폴더가 바뀐 카드만 새로.
- R5 참: redraw.spec 4번(2,000개 중 1개 → 새 카드 1개).
- R6 거짓: `npm run check` 통과, 포커스 되돌리기(E2)·빈 화면 문구(E3)는 전과 같으나 ISSUE-001의 경우 화면이 전과 다름.

실행한 확인:
- 다시 읽기: `ls`, `grep`, `sed`, `cat`으로 파일 읽음. 변경 표 4개 파일이 diff에 있음, 요청에 없는 새 동작 없음(빈 문구·숨김 풀기는 DESIGN.md에 있음), CHANGELOG·형식 규칙 문서 없음
- diff: `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff --name-status main...5f3dd11` → A branches/017 DESIGN·IMPLEMENTATION·REVIEW, M docs/DECISIONS.md, M docs/HANDOFF.md, M src/gallery/render.ts, A tests/e2e/redraw.spec.ts. `git -C /Users/hyunseop/Developer/Projects/chrome-extension-project diff main...5f3dd11` → 읽음
- 빌드·시험: `npm --prefix /Users/hyunseop/Developer/Projects/chrome-extension-project run check` → tsc 통과, Vitest 12개 파일 181개, 빌드 뒤 Playwright 71개 통과(2.4분), exit 0
- 경계 값: `/Users/hyunseop/Developer/Projects/chrome-extension-project/node_modules/.bin/playwright test --config /private/tmp/claude-501/-Users-hyunseop-Developer-Projects-chrome-extension-project/982514a7-317b-4299-b407-8aa48da7f5b5/scratchpad/e2e/pw.config.mjs` 3번(1차는 리뷰 쪽 스크립트 선택자·문구 실수로 E1·E4 실패, 2차 E1 실패·E2~E4 통과, 3차 `-g E1` E1 실패). E1 폴더 X→Y 저장 뒤 다시 그리기 전에 크롬이 X로 돌아옴 → 기대 X → Y로 남음(ISSUE-001). E2 태그 버튼에 포커스가 있는 카드 C를 맨 앞으로 → 같은 요소 [C,A,B], 포커스 유지. E3 폴더 창 마지막 북마크 지움 → `빈 폴더입니다.` 하나, 다시 추가 → 카드 하나, 바깥 화면 모두 지움 → `북마크가 없습니다.` 하나, 다시 추가 → 카드 하나. E4 주소 변경·빈 제목(호스트 표시)·폴더 안으로 옮김·검색 화면 전환(메타 `c.example · 북마크바 / F`) 모두 맞음
- 실행·검증 명령: PROJECT_CONTEXT §17 명령(npm ci, build, typecheck, test, test:e2e, check)이 package.json scripts와 맞음
- 작업 밖 원인: 없음. E1의 017 전 동작은 main을 실행하지 않고 코드(`replaceChildren`으로 전부 다시 그림)로 판단

발행한 ISSUE: ISSUE-001(차단), ISSUE-002(권고)

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
