# 045 첫인상 다듬기
상태: 병합 가능

## A 1차

대상 커밋: 5e1272f (리뷰: 서브 에이전트)

R별 판정:
- R1 참: 지연 0s, 0.028s … 0.336s(13번째부터 같음), 길이 0.44s. 검색 결과 타일 `animationName` 모두 `none`, 검색어를 지운 뒤 다시 등장하는 타일 16개 중 0개(`gallery.css` 1173~1182, `render.ts` 113, `gallery.ts` 533).
- R2 참: 고르지 않은 타일은 `0 0 0 1px var(--line-strong)`만, 고른 타일은 마우스를 올려도 3px 링·24px 빛, 이름 `--accent`. 방향키로 고른 타일도 같음. 안내 문구 `index.html` 118.
- R3 거짓: 맨 위 값(1280×720 471, 400px 240, 2000px 620)과 그림 줄어듦(최소 40)은 맞으나 스크롤하면 줄어듦(ISSUE-001).
- R4 참: `#cards`에 `aria-live` 없음, 150ms 빈 값, 550ms "북마크 5개 중 1개", 같은 문구 다시 안 넣음, 공백·쉼표만은 비움, 100ms 간격 입력 중 0회·멈춘 뒤 1회, 결과 없음 문구.
- R5 참: 다크 덮개 `linear-gradient(rgba(6, 9, 20, 0.5), rgba(6, 9, 20, 0.62))`, 그림 배경 text-shadow 다크 `rgba(6,9,20,0.75) 0 1px 12px`·라이트 `rgba(237,241,248,0.9) …`, 단색 `none`.
- R6 참: `전체`에서 `서울`·`c#`·`서울시` → `#서울`·`#c#`·`#서울시`, 범위 `all`, pressed true, 다시 누르면 비고 false. `#lo #fi`. `태그` 범위 칩은 `서울`. 결과 없음의 `전체에서 찾기`를 Enter로 → `all`, 결과, `gallery.searchMode=all`.
- R7 거짓: `npm run check`는 통과하나 042 "독 크기 고정"이 ISSUE-001로 깨짐.

실행한 확인:
- 다시 읽기: DESIGN.md·IMPLEMENTATION.md, §17과 package.json scripts(일치), docs/DECISIONS.md·HANDOFF.md
- diff: `git diff --name-status main...5e1272f && git diff --stat main...5e1272f` → 13개 파일, 변경 표 10개 모두 포함. `git diff main...5e1272f -- src docs .workflow`, `git diff main...5e1272f -- tests`, 이어 `git diff main...5e1272f | grep -c "" ; git diff main...5e1272f | grep "^diff --git"` → 683줄, 13개 파일
- 빌드·시험: `npm run check > …/scratchpad/check.log 2>&1` → EXIT 0(Vitest 27개 파일 316개, Playwright 152개 6.2분)
- 경계 값: `npx playwright test --config …/scratchpad/r045/pw.config.mjs`(5개 통과), `chip045` 1개, `scroll045` 2개. 120개 1280×720 맨 위 → 471 → 471. 스크롤 2000 → 471 → 240(`--dock-top` 2016px). 스크롤한 채 검색 → 471 → 240. 스크롤한 채 창 높이 800 → 551 → 240(8334px). 다시 맨 위 → 471 → 240. 30개 scrollTo 300 → 471 → 340, 600 → 240, 맨 위 → 240. 60개 같음(1216px). 창 높이 400 → 240 → 240, 2000 → 620 → 620. 1280×520 고른 타일 → 271, 그림 40(마지막 버튼은 독 안 스크롤, 요청이 정한 크기 밖). R1·R2·R4·R5·R6 값은 위 판정과 같음. 처음 실행에는 임시 폴더의 다른 spec이 섞여 4건 실패(무관)
- 실행·검증 명령: §17 명령이 package.json scripts와 모두 맞음

발행한 ISSUE: ISSUE-001(차단), ISSUE-002(권고). 작업 밖 원인 없음(R5 눈 확인은 computed style로 대신).

## A 2차

대상 커밋: f6f1ac4 (리뷰: 서브 에이전트)

R별 판정:
- R3 참: `syncDockTop`이 sticky가 아닌 `.home-main`으로 `--dock-top`을 잼(`gallery.ts:77`, `:573-577`). 같은 `.home` flex 줄이고 독은 `align-self: flex-start`라 시작 위치가 같음(`gallery.css:792-857`). 1000px 이하는 독이 숨음(`gallery.css:1139`). 경계 값 모두 `--dock-top` 185px, 높이가 식과 맞음.
- R7 참: `npm run check` 통과.
- ISSUE-001 고쳐짐: 120개 1280×720 300·600·2000·4947·8206px 스크롤과 맨 위로 돌아온 뒤 모두 471px. 스크롤한 채 창 크기·검색·비우기·북마크 더하기도 맞음. `home.spec` "in a low window…"에 60개와 스크롤 확인(`home.spec.ts:475-487`). DESIGN·IMPLEMENTATION 맞음.
- ISSUE-002 고쳐짐: `docs/HANDOFF.md:8` 045 규칙으로 바뀜, DECISIONS 045와 맞음.

실행한 확인:
- 다시 읽기: DESIGN.md·IMPLEMENTATION.md, ISSUES.md·FIXES.md의 ISSUE-001·002
- diff: `git diff 5e1272f...f6f1ac4 --stat && git diff 5e1272f...f6f1ac4` → 5개 파일 +22 −11. `git diff --name-status main...f6f1ac4` → 13개 파일, 변경 표 10개 모두 포함. `git status --short` → 깨끗함
- 빌드·시험: `npm run build` → built dist/. `npm run check` → EXIT 0(Vitest 27개 파일 316개, Playwright 152개 5.9m)
- 경계 값: `npx playwright test --config …/scratchpad/bv/pw.config.ts` → 5 passed(처음은 "Cannot use 'import.meta' outside a module", 임시 폴더에 package.json `{"type":"module"}`을 두고 다시 실행). 120개 맨 위 → 471 → 471(185px). 스크롤 300·600·2000·5000(4947)·100000(8206) → 471 → 모두 471. 맨 위로 → 471. 맨 위 타일 고름 → 마지막 버튼 아래 끝이 키 안내 위 → 637 < 669, 독 안 스크롤 0. 1500 스크롤한 채 720 → 660 → 411 → 411. 1500×900 스크롤 1500 → 620 → 620, 맨 위 → 185·620. 1500 스크롤한 채 검색 "S11" → 471, 비우고 스크롤 → 471, 맨 위 → 471. 4개 창 높이 1200·900 → 620, 400·300 → 240. 80개 1200 스크롤한 채 20개 더함 → 471(185px)
- 실행·검증 명령: 없음(볼 것에 들지 않음)

발행한 ISSUE: 없음. ISSUE-001·002 확인됨. 작업 밖 원인 없음.
A 확인: `git diff --name-only f6f1ac4 HEAD -- . ':!branches/'` → 비어 있음.

## 최종 확인

대상 커밋: f6f1ac4

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
