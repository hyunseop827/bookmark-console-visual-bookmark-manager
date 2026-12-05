# 034 배경 선택 기반
상태: 병합 가능

## A 1차

- 대상 커밋: 155a175 (리뷰: 서브 에이전트)
- R별 판정:
  - R1 참: `index.html:51`의 `#backdrop`(aria-label 배경), `gallery.ts:1270~`이 `optgroup`으로 채움. e2e에서 처음 값 `default`, 묶음 `['기본','단색']`, 항목 7개 글자가 요청대로.
  - R2 참: 기본 배경은 `color: var(--bg)`·`ribbon`(`backdrop.ts:44~49`), CSS는 `--backdrop-color`가 없으면 `var(--bg)`(`gallery.css:104`, `:117`). 라이트·다크 모두 빛과 리본이 보이고, 다크 색 rgb(6, 9, 20).
  - R3 참: 단색은 층 `none`이고 `gallery.css:122~128`가 빛·리본을 끔. 테마마다 색이 다르고, 테마가 바뀌면(시스템 모드 포함) `MutationObserver`(`backdrop.ts:124`)가 다시 칠함. `단색 · 테마 색`은 `var(--bg)`. 단위에서 라이트 밝기 > 0.85, 다크 < 0.15.
  - R4 참: `gallery.backdrop` 저장, 다시 열어도 유지, 다른 탭 따라감. 모르는 값·빈 값·저장소를 못 쓰는 경우는 기본. 저장이 실패해도 그 페이지에서는 고른 값이 유지됨(DESIGN에 적힘).
  - R5 참: 배경 하나 = `BACKDROPS` 항목 하나. `backdropMenu`는 빈 묶음을 숨기고, `theme` 항목을 더하면 `테마` 묶음과 테마별 층이 적용됨(단위).
  - R6 참: `theme-boot.ts`가 `startTheme()` 뒤 `startBackdrop()`, `index.html:9` head에서 `theme-boot.js`. `body`가 생기는 순간 이미 `data-backdrop=solid-violet`, `--backdrop-color=#eee8f8`.
  - R7 참: `npm run check` 통과.
- 실행한 확인:
  - 다시 읽기: DESIGN.md·IMPLEMENTATION.md 읽음. 루트에 README·CONTRIBUTING·CHANGELOG 없음(`README-workflow.md`는 열어 보지 않음).
  - diff: `git diff --name-status main...155a175` → 15개(변경 표 12개 + 기록 폴더 3개). `git diff main...155a175 -- src tests .workflow`·`git diff main...155a175 -- docs | head -150` → 전체 읽음(경로 없는 diff 대신 둘로 나눠, name-status의 모든 파일을 다룸). `git diff f7e97d0^1 f7e97d0^2 -- docs/HANDOFF.md` → 병합 전에 HANDOFF에 "병합됨"을 미리 적는 것은 033과 같아 문제로 보지 않음.
  - 빌드·시험: `npm run check` → typecheck 통과, 23 files·285 passed, 112 passed (2.8m). `npm run typecheck` → 통과. `npm test` → 23 files·285 passed.
  - 경계 값: `node <scratchpad>/edge.mjs`(dist/를 Chromium에 확장으로 올림)·`node <scratchpad>/early.mjs`. 시스템 다크+남색 → rgb(11, 18, 41)·리본 없음 → 같음; 그때 body 배경 → rgb(11, 18, 41) → 같음; 시스템을 라이트로 → rgb(230, 235, 247) → 같음; 다크+테마 색 → rgb(6, 9, 20) → 같음; 다크+기본 → rgb(6, 9, 20)·빛·리본 → 같음; 다른 탭 `localStorage.clear()` → 기본(속성·메뉴) → 같음; 다른 탭이 테마를 라이트로(숲) → rgb(229, 241, 234) → 같음; 저장값 `""`·`"__proto__"`·`"toString"`·`"SOLID-NAVY"`·`" solid-navy"` → 기본 → 모두 같음; 저장소 예외 → 처음 기본, 먹색 고르면 rgb(236, 238, 241) 유지 → 같음; 같은 조건에서 다크 → rgb(17, 19, 23) → 같음; `setItem` QuotaExceeded → 남색 유지 → 같음. edge.mjs의 "body가 생길 때" 확인은 관찰 코드 잘못으로 `undefined`, early.mjs로 다시 해 `solid-violet|#eee8f8`.
  - 실행·검증 명령: §17이 package.json scripts와 모두 맞음, 빠지거나 미정인 명령 없음. `grep`으로 `theme.ts:57`이 `data-theme`를 light·dark로 두는 것 확인.
  - A 확인: `git diff --name-only 155a175 HEAD -- . ':!branches/'` → 비어 있음
- 발행한 ISSUE: 없음

## 최종 확인

대상 커밋: 155a175

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
