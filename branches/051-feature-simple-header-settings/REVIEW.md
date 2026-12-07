# 051 단순한 머리글과 설정
상태: 병합 가능

## A 1차

대상 커밋: e45cb04 (리뷰: 서브 에이전트)

R별 판정:
- R1 참: 시간·날짜 글자색 같음(라이트 rgb(22,29,54) = `--text`, 다크 rgb(238,241,255)), `.home-status` 배경 rgba(0,0,0,0)·테두리 0, `#stat-*`·`.home-stats` 0개, `#count`("북마크 7개") visually-hidden, 동기화 줄 평소 hidden, 저장 공간 거의 차면 `저장 확인 필요`, 비우고 다시 열면 숨음.
- R2 참: 메뉴 세 개, 저장값 `shuffle`·`""`·`SHUFFLE`·`섞기`·`null`·없음은 bookmark, name·recent 유지, 단위·drag-sort 통과.
- R3 참(ISSUE-001 별도): `설정` 하나·톱니 마스크, title "설정: 테마 다크", `T` → 패널 "설정"(테마·배경·`단축키 보기·바꾸기 ?`), 줄 Enter·클릭 → 패널 닫힘·단축키 창, `?`도 엶, 키 안내 `T 설정`, 동작 이름 "설정 열기 (테마·배경·단축키)", 창 높이 500px에서 패널 412px·overflow auto로 줄까지 스크롤.
- R4 참: 카드·폴더 타일 배경 라이트 rgba(250,251,253,0.82)·다크 rgba(14,18,36,0.72), 1px 테두리, 그림·이름이 상자 안, 간격 실측 12px(작은·큰 보기, 폴더 창도), 고른 타일도 같은 배경.
- R5 참: 독 340×620, 아이콘 56×56 가운데(오차 0,0), `--text-faint`·opacity 0.7, 보이는 "라이브러리" 없음, 안내 visually-hidden, 고르면 `#dock-library` 숨음, 배경 누르면 다시 보임, 1000px 이하에서 독 숨음.
- R6 참: `npm run check` 통과(단위 323, 브라우저 173).

실행한 확인:
- 다시 읽기: DESIGN.md·IMPLEMENTATION.md, §17과 package.json·scripts/(일치)
- diff: `git diff --name-status main...e45cb04` → 18개 파일, 변경 표 모두 포함. `git diff --stat main...e45cb04` → +256 −180. `git diff main...e45cb04 -- src docs .workflow`, `git diff main...e45cb04 -- tests`(합쳐 전체). grep으로 shuffle·섞기·stat-*·테마 팔레트 → sort.ts 주석 한 줄만
- 빌드·시험: `npm run check` → EXIT 0(28 files 323 tests, 브라우저 173 passed 5.8분)
- 경계 값: `npx playwright test --config <scratchpad>/pw/pw.config.mjs`, `... edge.spec.ts -g "R1|R2"`, `... focus051.spec.ts` → 모두 통과(이전 세션 시험도 함께, 판정에 안 씀). 저장값 `shuffle`·`""`·`SHUFFLE`·`섞기`·`null`·없음 → bookmark. name·recent → 그대로. 검색 중 `#count` → "북마크 7개". 저장 공간 거의 참 → `저장 확인 필요`·시계·날짜 보임. 창 높이 500px → 패널 스크롤. 목록 보기 간격 → 정하지 않음, 2px(050과 같음). 설정 패널 단축키 줄로 연 창 Esc → 정하지 않음, ISSUE-001
- 실행·검증 명령: §17 명령이 package.json과 모두 맞음

발행한 ISSUE: ISSUE-001(차단), ISSUE-002(권고), ISSUE-003(권고), ISSUE-004(권고). 작업 밖 원인 없음(main의 포커스 복원은 실행하지 않고 표준 dialog 동작으로 추정).

## A 2차

대상 커밋: 1ba7c11 (리뷰: 서브 에이전트)

R별 판정:
- R3 참: `shortcuts-window.ts:224-228` 창이 닫히면 setTimeout 뒤 포커스가 없거나 BODY이거나 `[hidden]` 안이면 `#palette-button`으로. `palette.spec` "the settings hold…" 마우스·키보드 통과, E1·E3~E5 기대대로, `T`·`?`·동작 이름 시험 통과.
- R4 참: 타일 상자 라이트 rgba(250,251,253,0.82)·다크 rgba(14,18,36,0.72)·1px 테두리(E6), 끄는 빈칸 `gallery.css:1835-1839` 배경 none·테두리 transparent, 간격·위치 시험 통과.
- R5 참: `dock.ts` 주석과 쓰지 않는 `percent()` 삭제뿐, 동작 그대로, `home.spec` 통과.
- ISSUE-001 고쳐짐: 설정 → 단축키 창 → Esc·`닫기` → `#palette-button`, Tab → `tag-all`(E1), 타일에서 `?`로 연 경우 타일로(E2), DESIGN에 적힘.
- ISSUE-002 고쳐짐: `docs/HANDOFF.md:8` "없으면 옅은 아이콘만(051, 안내 글은 화면 낭독기용)", 기준 날짜 2026-12-07, 단위 322, `dock.ts:1-4`·`:83` 주석. `docs/DECISIONS.md:93-94·162·173·259·263`의 옛 내용은 결정 이력이고 051 절(:267-269)이 바꾼다고 적어 맞지 않는 것으로 보지 않음.
- ISSUE-003 고쳐짐: `.gallery-count`·`.tool-shortcuts`·`percent()`와 그 시험 삭제, `grep -rn "gallery-count\|tool-shortcuts\|percent(" src tests` → 쓰는 곳 없음(`gallery.ts:992`는 같은 이름 지역 변수).
- ISSUE-004 고쳐짐: 끄는 동안 바둑판 보기 라이트·다크·마우스 올림 상관없이 배경 rgba(0,0,0,0)·테두리 transparent(E6).

실행한 확인:
- 다시 읽기: `git log --oneline -5`, `git status --short` → HEAD a55c196, 깨끗함. `grep -n "실행·검증 명령" -A 20 .workflow/PROJECT_CONTEXT.md`(볼 범위 아님)
- diff: `git diff --stat e45cb04...1ba7c11`, `git diff e45cb04...1ba7c11` → 8개 파일, 변경 표 새 줄 모두 diff에 있음. `git diff --name-status 1ba7c11 a55c196` → 기록 폴더만. CSS·문서 대조 grep·sed
- 빌드·시험: `npm run build` → built dist/. `npm run check` → 0, 브라우저 173 passed(6.0m). `npm run typecheck` → 오류 없음. `npm test 2>&1 | grep -E "Test Files|Tests "` → 28 files, 322 tests
- 경계 값: `npx playwright test --config <scratchpad>/rv/pw.config.ts` → 9 passed, `-g "E6"` 다시 → 4 passed(처음엔 "Cannot use 'import.meta' outside a module", `{"type":"module"}`를 두고 다시; E6 첫 실행은 emulateMedia만 써 `chooseTheme`으로 다시). E1 설정 → 단축키 → `닫기` → palette-button, Tab → tag-all. E2 타일 → `?` → Esc → 같은 card-link. E3 BODY → `?` → Esc → palette-button. E4 설정 → 단축키 → `바꾸기` → Esc → Esc 두 번 반복 → 두 번 모두 palette-button. E5 `T` → Tab 두 번 → Enter → Esc → palette-button. E6 `.tile--dragging` card·folder-card 라이트·다크·바둑판·목록 → 기대 상자 없음 → 모두 배경·테두리 rgba(0,0,0,0)(목록 보기 마우스 올림만 main에도 있는 `[data-view='list'] .card:hover`의 var(--surface))
- 실행·검증 명령: 없음(볼 것에 들지 않음)

발행한 ISSUE: 없음. ISSUE-001~004 확인됨. 작업 밖 원인 없음.
A 확인: `git diff --name-only 1ba7c11 HEAD -- . ':!branches/'` → 비어 있음.

## 최종 확인

대상 커밋: 1ba7c11

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
