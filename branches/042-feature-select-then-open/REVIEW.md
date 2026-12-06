# 042 고르고 열기와 독 정리
상태: 병합 가능

## A 1차

- 대상 커밋: 6e5ca07 (리뷰: 서브 에이전트)
- R별 판정:
  - R1 참: 라이브러리·북마크 A·이름 400자·위 폴더·안쪽 폴더·목록 보기·1001px 모두 [340, 620], 동작 버튼 위쪽이 북마크·폴더 모두 372px(`gallery.css:846~`).
  - R2 참: 라이트·다크 둘, 처음 다크. 저장값 없음·`system`·`garbage`·빈 값·`LIGHT`·` light` → 다크, `light` → 라이트, `dark` → 다크(시스템 색을 바꿔도 같음). 팔레트 테마 2개·미리보기 1개씩(`theme.ts`, `palette.ts:116~`).
  - R3 참: 카테고리 다섯·제목·빈 글·`duplicatesOf`·태그 변경 시 다시 그림, 갤러리 태그 편집기로 붙여도 사본이 함께 빠짐.
  - R4 거짓(Alt만): 첫 누르기 고르기·둘째 열기·패널 안·좁은 창·chrome://·Shift·Enter·Space·Ctrl/Cmd·가운데·더블·세 번(탭 1) 참. Alt+누르기는 탭을 열지 않고 내려받음(ISSUE-001).
  - R5 참: 1001·1440px(목록 포함) 바깥·폴더 타일 막대 숨김, 1000px·패널 열림에서 보임, 독 `이름 바꾸기` → 입력란.
  - R6 거짓: `npm run screenshots` 실패(ISSUE-002). 나머지는 `npm run check` 통과.
  - R7 참: `npm run check` 0.
- 실행한 확인:
  - 다시 읽기: DESIGN·IMPLEMENTATION 읽음. 규칙 문서(CONTRIBUTING·CHANGELOG) 없음, HANDOFF·DECISIONS·STORE 형식 맞음.
  - diff: `git diff --name-status main...6e5ca07` → 29개, 변경 표 파일 모두 있음. `git diff --stat main...6e5ca07` → +514 −163. `git diff main...6e5ca07` → 파일로 저장된 것을 읽음. `git diff main...6e5ca07 -- src docs`, `-- tests/e2e/home.spec.ts`, `-- tests/unit tests/e2e/theme.spec.ts`, `-- tests/e2e/keyboard.spec.ts tests/e2e/shortcuts.spec.ts tests/e2e/palette.spec.ts tests/e2e/views.spec.ts tests/e2e/folders.spec.ts` → 다시 봄.
  - 빌드·시험: `npm run check` → 26 files·306 passed, 143 passed (3.8m), exit=0(HANDOFF 수와 같음).
  - 경계 값: `npx playwright test --config <scratchpad>/e2e/pw.config.mjs`·`pw2.config.mjs`(boundary·boundary2, 첫 실행의 "R4 press edges" 실패는 스펙 시간 초과라 boundary2에서 다시 통과). R1 위와 같음; 1280×560 → (정하지 않음) → 340×620, 마지막 버튼 아래끝 773px(화면 밖, 스크롤로 닿음). R3 중복 묶음: `watch?v=b`·`youtu.be/b`, `b.example/`·`B.example/#frag`, `chrome://settings/` 둘 함께, `b.example/?q=1` 빠짐, 6개; 이름순 → `0 B 사본`·`B`·`설정`·`설정 사본`·`영상`·`Z 영상 짧은`; 북마크 없음 → 빈 글 둘; 태그 편집기로 B 태그 → B·사본 빠짐. R4: chrome:// 첫 0·둘째 1; Shift 1; Alt(고르지 않음·고름) → 열림 → 탭 0·내려받기(틀림); 오른쪽 버튼 → (정하지 않음) → 탭 0·고름; 세 번 → 1; 키보드 포커스 뒤 누르기 → 1; 폴더 Space → 열림; 패널 안 폴더·북마크 첫 고르기·둘째 열림; 1000px 첫 0(링)·둘째 1; 패널 연 채 빈 곳 더블 → 첫 누르기가 닫음(018). R5 위와 같음.
  - 실행·검증 명령: §17 명령이 package.json·scripts/와 맞음. `npm run screenshots` → TimeoutError, `node scripts/screenshots.mjs` → `locator.click: Timeout 30000ms exceeded`(`.card-tags-edit` 보이지 않음), 종료 1(release png는 백업 후 `cmp`로 그대로임 확인, `git status --short` 깨끗함). icons·package는 실행 안 함(관계없음).
- 발행한 ISSUE: ISSUE-001(차단), ISSUE-002(차단), ISSUE-003(권고), ISSUE-004(권고)

## A 2차

- 대상 커밋: cb05fd7 (리뷰: 서브 에이전트)
- 다시 하는 리뷰: 이전 대상 6e5ca07, 볼 것 ISSUE-001~004
- ISSUE별: ISSUE-001 예(R4·설계와 이유·`docs/DECISIONS.md:193`에 Alt는 크롬 기본 동작(내려받기), `dock.ts:178`의 `plain`이 altKey면 거짓). ISSUE-002 예(`scripts/screenshots.mjs`가 `addInitScript`로 `gallery.theme`, 독 `태그`로 태그; `npm run screenshots` 두 장, 1 다크·2 라이트·태그 보임; 영향 범위·변경 표에 들어감). ISSUE-003 예(세 곳 고쳐짐; 같은 성격 한 줄이 남아 새 권고). ISSUE-004 예(`.dock` 높이 `min(620px, calc(100vh - 32px))`·`overflow-y: auto`, 시험 하나 더함).
- R별 판정: R1 참(652 이상 620, 낮으면 창 − 32, 라이브러리·북마크·폴더 같음, 넘치면 독 안 스크롤; 높이 800에서 북마크 내용 605로 스크롤 없음). R4 참(Ctrl·Cmd 새 탭, Shift 새 창, Alt 내려받기). R6 참(screenshots 회복, 브라우저 144 통과). R7 참. R2·R3·R5는 범위 밖(전체 시험 통과). 변경 표 파일 모두 `git diff --name-status main...cb05fd7`에 있음.
- 실행한 확인:
  - 다시 읽기: `ls branches/042-feature-select-then-open/ && git log --oneline -5 && git status --short && ls` → 문서 5개, HEAD 7154b6c, 깨끗함. `cat DESIGN.md IMPLEMENTATION.md ISSUES.md FIXES.md` → 읽음.
  - diff: `git diff 6e5ca07...cb05fd7 --stat && git diff 6e5ca07...cb05fd7` → 10개, +89 −26. `sed -n 150,215p src/gallery/dock.ts`, docs·PROJECT_CONTEXT `grep -rn "Alt"` → 문서끼리 맞음. `grep -n "altKey\|chrome://\|isPrivileged\|tabs.create" src/gallery/*.ts`, `sed -n 245,265p .workflow/PROJECT_CONTEXT.md`, `cat .gitignore` → §17 맞음, `release/` 무시 대상. `git diff main...cb05fd7 -- src/gallery/gallery.ts | grep -n "openWithTabsApi\|altKey"` → 없음. `git diff --name-status cb05fd7 7154b6c && git diff --name-status main...cb05fd7` → 대상 뒤는 기록 폴더뿐, 목록이 변경 표와 맞음. `git grep -n -i "system\|시스템\|prefers-color\|matchMedia\|colorScheme" cb05fd7 -- src tests scripts | grep -v "systemFont\|system-ui" | head -30` → 설명 주석·`emulateMedia` 시험뿐. `git show cb05fd7:tests/e2e/palette.spec.ts | sed -n 33,85p; git grep -n "시스템\|크롬 모양\|appearance" cb05fd7 -- docs/HANDOFF.md docs/STORE.md` → `docs/HANDOFF.md:27` 남음.
  - 빌드·시험: `npm run check 2>&1 | tail -40` → 0, 144 passed (3.7m). `npm run typecheck` → 오류 없음. `npm test` → 26 files·306 passed. `rm -f release/screenshot-1.png release/screenshot-2.png; npm run screenshots 2>&1 | tail -15; ls -la release/screenshot-*.png` → built dist/, 두 장 저장(407986 B·388794 B), 열어 다크·라이트·태그 확인.
  - 경계 값: `node edge.mjs`·`node edge.mjs 2>&1 | node -e '…요약…'`·`node edge2.mjs 2>&1 | tail -10`(scratchpad). 고르지 않은 http Alt → 내려받기 → 내려받기 1·새 페이지 0·고름. 고른 http Alt → 내려받기 → 같음. Shift → 새 창 → 새 페이지 1. Ctrl/Cmd → 새 탭 → 1. 고르지 않은 폴더 Alt → 막지 않음 → 패널 열림. `chrome://extensions/` Alt → (정하지 않음) → 새 페이지 1·내려받기 0(042 이전부터의 `openWithTabsApi`, 바뀌지 않음). 창 높이 800/652/651/600/560/400/200 → 620/620/619/568/528/368/168 → 같음(셋 모두), 위 16, 아래끝 창 안, 넘치면 스크롤로 닿음.
  - 실행·검증 명령: 위 diff 줄의 §17 확인.
  - A 확인: `git diff --name-only cb05fd7 HEAD -- . ':!branches/'` → 비어 있음
- 발행한 ISSUE: ISSUE-005(권고, HANDOFF 024 줄) — 반박해 철회(FIXES).

## 최종 확인

대상 커밋: cb05fd7

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
