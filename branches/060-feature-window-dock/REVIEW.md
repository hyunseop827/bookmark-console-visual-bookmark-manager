# 060 폴더 창을 고르면 독에 그 폴더
상태: A 작업

## 서브 에이전트 1차

대상 커밋: 95f2695 (리뷰: 서브 에이전트)

R별 판정:
- R1 참: window-dock.spec 1번 통과. 빈 폴더 → `비어 있음`·종이 0·경로 없음, 음악›재즈›비밥 → 경로 `음악 › 재즈`, 제목 "" → `이름 없는 폴더`, 기타 북마크 아래 폴더 → 경로 `기타 북마크`. 다만 가운데·오른쪽 누르기도 창을 고름(ISSUE-002).
- R2 참: 시험 통과. 가운데 단추로 갤러리·창 안 폴더 열기, 창 둘에서 독 `창 닫기`(마우스), 다른 곳에서 폴더 지움, body 포커스 Esc → 남은 앞 창. 빈 폴더를 키로 열면 포커스는 닫기 단추, 독은 `열린 폴더`.
- R3 참: 시험 통과. 폴더 범위 검색 Enter → 창 첫 타일 M1 포커스·독 M1, 키로 앞 창 닫기 → 남은 창 첫 타일 M1.
- R4 참: 시험 통과. 키로 옮긴 뒤 창 경로 `음악`+`빈폴더`, 독 경로 `음악`. 색은 창 `data-color`와 독 그림 둘 다 red.
- R5 거짓: 독 단추로 색을 바꾸면 포커스가 BODY(ISSUE-001). 이름 바꾸기·옮기기·옮기기 취소·이름 취소는 같은 단추, 지우기 뒤 첫 단추, 키로 닫기는 남은 창 첫 타일, 마지막 창은 연 폴더 타일(`폴더`/`음악`), 독 Esc는 닫기 단추.
- R6 참: 시험 통과.
- R7 참: 영어 e2e와 i18n 단위 시험 통과.
- R8 참: `npm run check` exit 0.

실행한 확인:
- 다시 읽기: 기록 폴더 DESIGN.md·IMPLEMENTATION.md, grep·sed·Read로 코드와 package.json, scripts/, i18n.test.ts
- diff: `git diff --name-status main...95f2695`·`git diff --stat main...95f2695` → 14개 파일, 변경 표 11개 모두 있음(나머지는 기록 문서 3개). `git diff main...95f2695` 전체(87.7KB) 읽음. 경로별로 다시 봄: `git diff main...95f2695 -- src/gallery/dock.ts`, `git diff main...95f2695 -- src/gallery/gallery.ts src/gallery/render.ts src/gallery/messages.ts src/gallery/index.html`, `git diff main...95f2695 -- tests/ docs/ .workflow/ branches/060-feature-window-dock/REVIEW.md`, `git diff main...95f2695 -- src/gallery/render.ts | grep ...`
- 빌드·시험: `npm run check` → exit 0, tsc 통과, vitest 30 files·340 passed, playwright 212 passed(6.3m), HANDOFF 수(340·212)와 같음
- 경계 값: OS 임시 폴더에 프로젝트 fixtures를 쓰는 spec. `npx playwright test --config <scratchpad>/pw.config.mjs` → 이전 세션의 스크래치 spec까지 함께 돌아 38 passed, 1개는 리뷰 locator 오류로 실패(남은 spec shot060이 프로젝트에 `undefined/`(png 2장)를 만들어 바로 지움, `git status` 깨끗함). `npx playwright test --config <scratchpad>/pw.config.mjs boundary.spec.ts` → 4 passed. `npx playwright test --config <scratchpad>/pw.config.mjs boundary2.spec.ts` → 2 passed, 1개는 겹친 창 때문에 리뷰 클릭이 막혀 시간 초과. `npx playwright test --config <scratchpad>/pw.config.mjs boundary2.spec.ts -g "right and middle"` 두 번 → 1번째 리뷰 클릭 위치 오류로 실패, 2번째 통과. 표시: 빈 폴더 창 → `비어 있음`, 종이 0, 경로 없음 → 같음; 음악›재즈›비밥 → `음악 › 재즈` → 같음; 제목 "" → `이름 없는 폴더`, 이름 창 칸이 비고 단추 꺼짐 → 같음; 기타 북마크 아래 폴더 → 경로 `기타 북마크`, 단추 5개 → 같음. 이름 바꾸기: 그대로 Enter → 쓰지 않음 → onChanged 0; 공백만 → 단추 꺼짐, Enter로 닫히지 않음 → 같음; `  새 음악  ` → 설계가 정하지 않음 → `새 음악`으로 저장(새 폴더 창과 같은 trim); ` 공부 `를 그대로 둠 → 바꾸지 않음 → `공부`로 바뀜(ISSUE-003); 창이 열린 동안 폴더가 지워짐 → `이름을 바꾸지 못했습니다` 알림 → `이름을 바꾸지 못했습니다: Can't find parent bookmark for id.`. 키보드: 색 → 같은 단추 → BODY(ISSUE-001); 옮기기·옮기기 Esc·이름 Esc → 같은 단추 → 같음; 앞 창을 키로 닫기 → 남은 창 첫 타일 → M1; 마지막 창을 키로 닫기 → 연 폴더 타일 → 음악 타일 포커스, 독 `폴더 음악`. 따라가기: 가운데 단추로 갤러리 폴더 → `열린 폴더 음악`; 가운데 단추로 창 안 폴더 → `열린 폴더 재즈`; 독 `창 닫기`(마우스, 창 2개) → `음악`; 다른 곳에서 폴더 지움 → `음악`; 다른 곳에서 폴더 옮김 → 독 경로 `기타 북마크`; body에서 Esc → `음악`; 빈 폴더를 Enter로 열기 → `열린 폴더 빈둘`(포커스 닫기 단추); 폴더 범위 검색 Enter → `북마크 M1`; 가운데·오른쪽 단추로 제목 줄 → 고르지 않음(설계) → 그 창을 고름(ISSUE-002)
- 실행·검증 명령: §17의 build·typecheck·test·test:e2e·check·icons·package·screenshots가 package.json에 있고 scripts/*.mjs도 있음 → 맞음

발행한 ISSUE: ISSUE-001(차단), ISSUE-002(차단), ISSUE-003(차단)

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
