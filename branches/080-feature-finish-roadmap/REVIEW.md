# 080 로드맵에 남은 일 고침
상태: A 작업

## A 1차

대상 커밋: befd131 (리뷰: 서브 에이전트)

### R별 판정

| R | 판정 | 근거 |
| --- | --- | --- |
| R1 | 참 | `storage-space` 단위·브라우저 시험 통과. 창에 KB·항목 수·종류별·사진 수가 있음 |
| R2 | 참 | 항목 446/447, 92159/92160바이트에서 경고가 맞게 바뀜. 글이 합친 양과 정리할 곳을 말함 |
| R3 | 참 | 확인한 뒤 없는 것만 지움. 태그를 읽을 수 없으면 정리하지 않음. 알림은 ISSUE-007 |
| R4 | 참 | 지난 것과 망가진 것만 지워짐(미리보기를 끈 때도) |
| R5 | 참 | `backup.spec.ts`의 080 시험 통과 |
| R6 | 거짓 | ISSUE-002·003. 지우기·중복 정리·이름·태그 이름 바꾸기·합치기·지우기·새 폴더, 창과 글자 칸에서의 키는 맞음 |
| R7 | 참 | `undo.spec.ts`의 알림 시험 통과 |
| R8 | 참 | 1000px에 단추 있음, 1001px에 없음. 폴더 창 안과 키보드로도 됨 |
| R9 | 참 | 14/15개, 자바스크립트 빼기, 정렬 셋에서 보이는 차례. 도구 줄은 ISSUE-004 |
| R10 | 참 | 같은 영상 한 번, 50개까지, 51개면 앞의 50개와 알림 |
| R11 | 참 | 실제 `update` 사건으로 한 번만 알림. 설치·같은 버전에는 없음 |
| R12 | 참 | 설명 창이 먼저 뜨고 '계속'에서만 권한 요청(`web-previews`·`dock-editors` 시험) |
| R13 | 거짓 | ISSUE-001 |
| R14 | 참 | `welcome.spec.ts` 통과 |
| R15 | 참 | `src/manifest.json`과 `manifest.test.ts`. 맥의 시험용 크롬은 B를 받음. 리눅스·윈도는 여기서 못 봄 |
| R16 | 참 | 조합 입력 네 단계 실행 |
| R17 | 참 | 규칙을 되돌려 넣기 전후 네 보기의 높이가 같음 |
| R18 | 참 | 강제 색 브라우저 시험 통과, 규칙 확인 |
| R19 | 참 | 두 폭·두 테마·여섯 보기에서 그림 위의 것이 모두 3:1 이상 |
| R20 | 참 | `home.css`가 이웃 선택자를 씀. IMPLEMENTATION의 시간 수치(14.0 → 1.5ms)는 다시 재지 않음 |
| R21 | 참 | 독 편집기에 치는 동안 타일·독이 바로 바뀌고 친 글자와 포커스가 남음 |
| R22 | 참 | `tag-view.spec.ts` 통과 |
| R23 | 참 | `dist/gallery/theme-boot.js` 3678바이트(릴리스 3639), 한글 없음 |
| R24 | 참 | 단위·브라우저 시험 통과, 크롬 문서·소스와 맞음 |
| R25 | 참 | 두 언어의 제한적 사용 문장, 시행일 2026-12-22(커밋한 날), 업데이트 버전, 이어 보기 |
| R26 | 참 | 권한·최소 크롬·의존성·`codec.ts`·`backup.ts`가 바뀌지 않음 |
| R27 | 거짓 | `docs/DECISIONS.md:766` 문장이 실제 동작과 다름(ISSUE-003). ROADMAP의 `[x]`·까닭과 나머지는 맞음 |

### 실행한 확인

- 다시 읽기: `DESIGN.md`(R 27개), `IMPLEMENTATION.md`, `PROJECT_CONTEXT.md`, HANDOFF·DECISIONS·ROADMAP·PRIVACY·STORE·PUBLISH_GUIDE·README·CHANGELOG, `src/gallery/gallery.ts`(160줄부터 끝까지)·`thumbnail-editor.ts`·`src/storage/metadata-store.ts`와 바뀐 소스 → 변경 표와 `git diff --name-status`가 86 대 86, 파일과 상태가 같음(내용은 ISSUE-005).
- diff: `git rev-parse HEAD`, `git status --short`, `git log --oneline main..HEAD`, `git merge-base main HEAD` → 깨끗, 커밋 둘(b2704d9, befd131), merge-base = main(0c8d716). `git diff main...befd131154ed6574b688d04038167d428cddb34a` → 6245줄, 86파일(추가 12·수정 74·삭제 0), 전체를 읽음.
- 빌드·시험: `npm run check` → 종료 0, 8분 21초. 타입 검사 통과, 단위 44파일 578개 통과, 빌드 통과, 브라우저 326개 통과(8.3분), 실패·flaky·건너뜀 없음(Node v26.15.1, npm 11.21.3, Playwright 1.64.1). GitHub의 리눅스 확인(실행 50963088981) → 성공, 단위 578, 브라우저 326(13.1분).
- 경계 값: 리뷰가 임시 폴더에 만든 시험(`npx playwright test -c $S/rv080/playwright.config.ts a.spec.ts`부터 `i.spec.ts`까지, `$S`는 임시 폴더)으로 실제 확장을 올려 실행.
  - 기대와 다름: 북마크 0 + 북마크바의 빈 폴더, '전체' → 안내 → 없음(ISSUE-001). 북마크 0 + 기타 북마크 안의 빈 폴더 → 안내 → 없음(ISSUE-001). 편집기를 연 동안 다른 PC만 바꾸고 Esc, ⌘Z → 지운 B가 돌아오고 A의 태그는 그대로 → B는 안 돌아오고 A의 태그가 [처음](ISSUE-002). 둘 다 바꾼 뒤 ⌘Z → [처음, 다른PC] → [처음](ISSUE-002). 같은 폴더 안에서 다시 옮겨짐, ⌘Z → 그대로 두고 알림 → 되돌림(ISSUE-003). 폴더로 옮긴 뒤 그 안에서 다시 옮겨짐 → 그대로 두고 알림 → 북마크바로 돌아감(ISSUE-003). 정리 확인 창이 뜬 동안 모두 다시 생김 → 정한 것 없음 → "정리했습니다:"와 "되돌릴 것이 없습니다."(ISSUE-007). 1100px에서 검색 → 타일이 안 밀림 → 145 → 193(ISSUE-004).
  - 기대와 같음: 북마크 0 + 빈 폴더, '북마크' 보기 → 안내. 확인 창에서 ⌘Z → 아무 일 없음. 폴더 창의 타일을 지우고 ⌘Z → 돌아옴. 태그 합치기·지우기·이름 바꾸기 뒤 ⌘Z → 앞의 태그. 항목 446 / 447, 92159 / 92160바이트 → 경고 없음 / 있음. 정리: 같은 주소 둘 중 하나만 지움, 유튜브의 다른 주소 꼴, 없는 북마크 → 없는 것만 지움. 캐시: og 31일·없음 8일·실패 2일·미래 시각·망가진 값, ytpl 400일 → 지워짐, 29일 된 것과 다른 열쇠 → 남음. 태그를 읽을 수 없을 때(m.v=99) 태그까지 내보내기 → 멈추고 알림, 설정만 가져오기 → 됨. 모두 열기 14, 14+자바스크립트 1 → 안 묻고 14탭, 15+자바스크립트 1 → 묻고 15탭. 연 태그와 '태그 없음' 검색에서 정렬 셋 → 연 차례 = 보이는 차례. 이어 보기: 영상 1개, 같은 영상 둘 → 단추 없음, 재생 목록만+영상+목록+쇼츠 → 영상 둘만, 50개 → 50개, 51개 → 앞의 50개와 알림. 폭 1000 / 1001 → 타일 단추 있음 / 없음(폴더 창 안도), 키보드로 옮기고 ⌘Z → 되돌림. 처음 설치, 같은 버전 다시 읽기 → 알림 없음, 0.1.0 → 0.1.1 → 처음 연 갤러리에만. 태그 보기에서 조합: ㅇ 0.1초 → 그대로, 음 → 음식·음악, 읍 0.3초 → 그대로, 읍 0.7초 → 없다고 함. 폴더 창 520×260, 북마크 40·폴더 4 → 규칙이 있으나 없으나 142.8 / 166.3 / 196.4 / 77. 포커스 테두리 → 그림 위의 것 3 이상. 독의 썸네일 편집기에 치는 동안 다른 PC가 태그를 닮 → 타일·독은 바로, 레일은 편집 끝에. 폴더 창을 연 채 모달 창 다섯에서 Esc → 그 창만 닫힘.
  - 정한 것 없음: 모두 열기 14개를 두 번 누름 → 28탭(ISSUE-009).
- 실행·검증 명령: `package.json`의 스크립트(build, typecheck, test, test:e2e, check, icons, package, screenshots)와 `PROJECT_CONTEXT.md` 17절이 이름까지 모두 맞고 '미정'이 없음. `release/`를 덮어쓰지 않게 같은 스크립트를 임시 폴더로 실행: `node scripts/build.mjs --release --out <임시>`, `node scripts/package.mjs --from <임시> --out <임시>.zip` → 20파일 212636바이트, `release/`의 zip과 `gallery/gallery.js`만 다름(ISSUE-013). `scripts/screenshots.mjs` → 스크린샷 넷과 홍보 타일이 만들어지고 끊은 바깥 요청 0. 실행하지 않음: `npm ci`·`npx playwright install chromium`(설치), `gh workflow run check --ref <브랜치>`(원격을 바꿈), `npm run icons`·`npm run package`·`npm run screenshots` 그대로(파일을 덮어씀). 설정 파일(`src/manifest.json`)이 바뀌어 `npm run check`가 `dist/`를 지우고 다시 빌드한 것으로 전체 시험과 실제 실행까지 함.
- 작업 밖 원인으로 막힌 확인: 북마크바가 실제로 둘인 크롬(시험은 트리를 흉내 냄), 윈도 크롬과 크롬OS에서 키 누르기, 윈도의 실제 고대비 모드, 실제 한글 입력기(CDP의 조합 입력으로 대신), 스토어가 실제로 한 업데이트(개발자 모드의 다시 읽기로 대신), 두 PC 사이의 실제 동기화, 크롬의 권한 창을 실제로 누르기, 저장소가 비공개라 '바뀐 점' 링크, main에서의 Esc(ISSUE-006, 브랜치를 옮기지 않음).

리뷰가 실행한 명령의 원문 목록은 임시 폴더의 `rv080/commands.txt`에 있다.

### 발행한 ISSUE

리뷰: ISSUE-001~007(차단), ISSUE-008~013(권고). A가 같은 커밋을 네 갈래로 따로 읽혀 더 찾은 것: ISSUE-014~017(차단), ISSUE-018~027(권고).

## A 2차

대상 커밋: 1720f23 (리뷰: 서브 에이전트. 다시 하는 리뷰: 이전 대상 befd131, 볼 것 ISSUE-001~028)

문제 N은 아래 '발행한 ISSUE'의 차례로 ISSUE-029~033이다.

### R별 판정

| R | 판정 | 근거 |
| --- | --- | --- |
| R1 | 참 | `storage-space.spec.ts:68`, `storage-space.test.ts:9·41` |
| R2 | 참 | `storage-space.spec.ts:251`, `metadata-store.test.ts:245`, 446·447·496·512개 실행 |
| R3 | 참 | `storage-space.spec.ts:68·113·135·166·241` |
| R4 | 참 | `web-previews.test.ts:424`, `playlist-thumbnails.test.ts:136` |
| R5 | 참 | `backup.spec.ts:259` |
| R6 | 거짓 | 태그 10개 상한에서 내 변경 하나가 아니라 다른 PC의 태그까지 없어짐(문제 2). 나머지는 `undo.spec.ts:31·58·163·216·289`로 맞음 |
| R7 | 참 | `undo.spec.ts:237` |
| R8 | 참 | `undo.spec.ts:312`, 폭 17곳 실행 |
| R9 | 참 | `find-sort.spec.ts:403·438`, 15개 실행 |
| R10 | 참 | `find-sort.spec.ts:471·494`, `youtube.test.ts:120·133` |
| R11 | 참 | `welcome.spec.ts:156`, `background.test.ts:53` |
| R12 | 참 | `web-previews.spec.ts:130` |
| R13 | 참 | `cards.spec.ts:73·86` |
| R14 | 참 | `welcome.spec.ts:48`, `src/gallery/welcome.ts:164~166` |
| R15 | 참 | `manifest.test.ts:29` |
| R16 | 참 | `find-sort.spec.ts:532` |
| R17 | 참 | 필요 없다고 정해 뺌(`docs/ROADMAP.md:57`). 스타일에 `grid-auto-rows` 없음 |
| R18 | 참 | 고대비로 실행: 보기 단추와 고른 칩의 테두리가 시스템 Highlight, 그림자 없음 |
| R19 | 참 | `home.spec.ts:976` |
| R20 | 참 | 안내는 이웃 선택자(`home.css`의 `.drag-hint:not([hidden]) + .section-tools`). 남은 `:has()`는 main에도 있던 다른 용도 |
| R21 | 참 | `tags.spec.ts:747·803·830` |
| R22 | 참 | 태그 지우기 → 전체로 나옴 → 되돌리기: 포커스 `search`. `tag-view.spec.ts:475` |
| R23 | 참 | `dist/gallery/theme-boot.js` 3,678바이트, `release.test.ts:93` |
| R24 | 참 | `bookmarks.test.ts:166·179·197·210`, `folders.spec.ts:494`. 문제 3·4는 R24의 글이 아니라 그 설계 문장의 것 |
| R25 | 참 | `docs/PRIVACY.md:3·5·13·31·41·43·51·69`. 시행일이 문장을 넣은 커밋 날짜와 같음(2026-12-22) |
| R26 | 참 | `manifest.json`은 `commands`만 바뀜. `package.json`·잠금 파일·`codec.ts`·`backup.ts`는 main과 같음 |
| R27 | 거짓 | 문제 1~4에서 어긋난 문장이 `docs/DECISIONS.md:766·767·781`에도 있음. ROADMAP과 다른 곳은 맞음 |

### ISSUE별 확인

| ISSUE | 고쳐짐 | 근거 |
| --- | --- | --- |
| 001 | 예 | `cards.spec.ts:86`. 기타 북마크의 빈 폴더, 깊은 북마크, 마지막 하나 지우기와 ⌘Z까지 맞음 |
| 002 | 예 | `undo.spec.ts:163`, `undo.test.ts:61~98`. ㉠·㉡ 모두 맞음. 10개 상한만 문제 2 |
| 003 | 예 | 같은 폴더 안에서 다시 옮긴 것은 두고, 옆이 지워져 밀린 것은 되돌림 |
| 004 | 예 | `home.spec.ts:1265`. 380~1800px을 5px마다, 두 언어로 쟀고 움직이는 폭이 없음 |
| 005 | 예 | 변경 표와 `git diff --name-status`가 같음(경로, 생성·수정). 세 행의 내용도 맞음 |
| 006 | 예 | `DESIGN.md` '창의 Esc와 포커스', `CHANGELOG.md:50`, `docs/DECISIONS.md:782`. 실행도 맞음 |
| 007 | 예 | `storage-space.spec.ts:166`. 하나만 돌아오면 나머지만 지우고 그렇게 말함 |
| 008 | 예 | 446개는 경고와 막대 색이 모두 없고, 447개는 모두 있음 |
| 009 | 예 | `find-sort.spec.ts:494`. 두 번 눌러도 한 번만 열림(남은 것은 문제 5) |
| 010 | 예 | `messages.ts` `welcome.previewsAbout` 두 언어에 "보이거나 곧 보일" |
| 011 | 예 | `README.md:15·18·112·115`, `docs/STORE.md:24·45` |
| 012 | 예 | `messages.ts:323` 주석이 `settings.backup`(324) 바로 위 |
| 013 | 예 | 지금 코드로 만든 `--release` 빌드와 zip이 같음(파일 20개, 소스맵 0). 스크린샷은 둘을 눈으로 봄, 12월 22일 것 |
| 014 | 예 | 로그인, 로그아웃, 한 벌이 없어질 때 모두 그대로. 드문 순서만 문제 4 |
| 015 | 예 | 중복의 차례가 계정, 이 기기 순. 함께 고친 바로 북마크에 문제 3 |
| 016 | 예 | `storage-space.spec.ts:135`, `folder-carry.test.ts:306` |
| 017 | 예 | 폭 17곳 × 보기 넷 × (북마크, 폴더, 가장 좁은 폴더 창): 밖으로 나간 단추 없음 |
| 018 | 예 | `storage-space.spec.ts:194`. 폴더 꾸미기를 지워도 바로 저장됨. 자리가 모자라면 경고 그대로 |
| 019 | 예 | `docs/PRIVACY.md:18·56`, `docs/DECISIONS.md:760` |
| 020 | 예 | `find-sort.spec.ts:494`(다시 볼 때까지 남음) |
| 021 | 예 | `messages.ts:254`에 영어 이름도 있음 |
| 022 | 예 | 단축키, 백업, 저장 공간, 초기화 창을 닫으면 `palette-button`. 가져오기 창은 코드로만 봄(`palette.ts:209`) |
| 023 | 예 | `docs/STORE.md:108`의 목록이 `messages.ts`에서 이름이 든 글과 맞음 |
| 024 | 예 | ⌘Z와 완료(마우스) 뒤 독의 태그 단추에 포커스. 이 고침이 문제 1을 만듦 |
| 025 | 예 | `find-sort.spec.ts:300`. 연달아 두 번 바꾸고 되돌리면 바로 앞 이름(북마크·폴더) |
| 026 | 예 | 포커스가 없을 때 ⌘Z를 눌러도 `body` 그대로 |
| 027 | 예 | 보지 않고 닫으면 번호가 남고, 두 탭이면 처음 본 탭에서만 알림 |
| 028 | 예 | `find-sort.spec.ts:256`. 새 폴더 이름 창과 지우기 물음도 각자 제 대답 |

### 실행한 확인

- 다시 읽기: 결과 없이 읽기만 한 `cat`·`sed -n`·`grep` 80여 개는 하나하나 옮기지 않았습니다. 읽은 것은 다음과 같습니다.
  - 기록 폴더의 네 문서(`REVIEW.md`는 읽지 않음), `PROJECT_CONTEXT.md`, `docs/DECISIONS.md` 080 절, `docs/ROADMAP.md`
  - `gallery.ts` 전체, 이번에 바뀐 `src/` 파일
  - 관련 시험 파일, `check.log`
  웹은 읽기만 함: 크롬 소스의 `bookmark_node.cc`·`bookmark_node.h`·`bookmark_model.cc`·`chrome_bookmark_client.cc`, developer.chrome.com의 bookmarks API 문서와 `blog/bookmarks-sync-changes`. `bookmark_api_helpers.cc`는 404였습니다.

  ```
  grep -rn "Alt+Shift" README.md docs/STORE.md docs/PRIVACY.md docs/HANDOFF.md docs/DECISIONS.md docs/ROADMAP.md CHANGELOG.md .workflow/PROJECT_CONTEXT.md src/gallery/messages.ts src/manifest.json src/_locales 2>/dev/null | cut -c1-330
  grep -nE "북마크 콘솔|Bookmark Console" src/gallery/messages.ts src/gallery/index.html src/gallery/quick-add.html src/_locales/*/messages.json src/manifest.json src/background/*.ts src/background.ts | cut -c1-200; echo; grep -n "이름을 바꿀 때" -A 16 docs/STORE.md | cut -c1-900
  sed -n 236,300p src/gallery/messages.ts && sed -n 318,345p src/gallery/messages.ts && sed -n 595,625p src/gallery/messages.ts && cat -n docs/PRIVACY.md | sed -n 1,90p | cut -c1-900
  git diff main...$T -- src/manifest.json package.json package-lock.json
  git diff main...$T -- src/gallery/backup.ts src/storage/codec.ts | head -80
  git log --format='%h %ad %s' --date=short -S'Limited Use' -- docs/PRIVACY.md
  grep -rn --include='*.css' --include='*.ts' --include='*.html' ':has(' src | cut -c1-220
  git grep -n ':has(' main -- 'src/**/*.css' | cut -c1-220
  grep -rn "grid-auto-rows" src/gallery/styles | cat
  git diff main...1720f23ec663cdb31465517d479693c087ea0d66 -- src/gallery/styles/forced-colors.css | cut -c1-200
  git diff --stat befd131154ed6574b688d04038167d428cddb34a...1720f23ec663cdb31465517d479693c087ea0d66 -- src | cat
  git show main:src/background/capture.ts | sed -n 52,72p
  git show main:src/gallery/folder-colors.ts | sed -n 60,115p
  grep -n "키로 되돌리면\|태그 편집은 그 편집기가\|북마크바가 둘일 때\|두 번 누르거나" docs/DECISIONS.md | cut -c1-120
  git status --short && git rev-parse --short HEAD && pgrep -fl "playwright|chrome-headless" | head -3; grep -E "exit |total|passed" /private/tmp/claude-501/s/111819006897/scratchpad/rr/check.log | tail -5
  ```
  (`$T`는 대상 커밋의 전체 해시입니다. 위 몇 줄은 `echo`로 제목을 붙여 한 번에 돌린 것을 명령별로 나눴습니다.)
- diff:

  ```
  git status --short && git branch --show-current && git log --oneline -12 && ls -la branches/080-feature-finish-roadmap/ && wc branches/080-feature-finish-roadmap/*
  git diff --stat befd131154ed6574b688d04038167d428cddb34a...1720f23ec663cdb31465517d479693c087ea0d66 && git diff --stat 1720f23ec663cdb31465517d479693c087ea0d66 HEAD && ls && cat package.json
  mkdir -p /private/tmp/claude-501/s/111819006897/scratchpad/rr && git diff befd131154ed6574b688d04038167d428cddb34a...1720f23ec663cdb31465517d479693c087ea0d66 > /private/tmp/claude-501/s/111819006897/scratchpad/rr/re.diff && wc /private/tmp/claude-501/s/111819006897/scratchpad/rr/re.diff && sed -n 1,420p /private/tmp/claude-501/s/111819006897/scratchpad/rr/re.diff
  git diff --name-status main...1720f23ec663cdb31465517d479693c087ea0d66 && echo ---- && cat branches/080-feature-finish-roadmap/IMPLEMENTATION.md
  diff <(git diff --name-status main...1720f23ec663cdb31465517d479693c087ea0d66 | awk '{k=($1=="A")?"생성":($1=="M")?"수정":($1=="D")?"삭제":$1; print $2, k}' | sort) <(grep -E '^\| `' branches/080-feature-finish-roadmap/IMPLEMENTATION.md | awk -F'|' '{gsub(/[ `]/,"",$2); gsub(/ /,"",$3); print $2, $3}' | sort) && echo "표와 diff 같음"; git diff --stat 1720f23ec663cdb31465517d479693c087ea0d66 HEAD; git merge-base main 1720f23ec663cdb31465517d479693c087ea0d66; git rev-parse main; tail -4 /private/tmp/claude-501/s/111819006897/scratchpad/rr/check.log
  git diff main...1720f23ec663cdb31465517d479693c087ea0d66 -- CHANGELOG.md | cut -c1-900
  git diff main...1720f23ec663cdb31465517d479693c087ea0d66 -- src/background/capture.ts tests/unit/quick-add.test.ts && grep -n "findPageBookmark\|pageBookmark" -r src | head -20 && sed -n '/export function pageBookmark/,/^}/p' src/gallery/*.ts
  git diff befd131154ed6574b688d04038167d428cddb34a...1720f23ec663cdb31465517d479693c087ea0d66 -- tests/e2e/cards.spec.ts tests/e2e/home.spec.ts tests/e2e/find-sort.spec.ts | grep '^[+-]' | cut -c1-260
  git diff main...1720f23ec663cdb31465517d479693c087ea0d66 -- src/gallery/styles/controls.css src/gallery/styles/home.css src/gallery/index.html | grep '^[+-]' | cut -c1-240 && grep -n "web-previews\|previewsButton" src/gallery/gallery.ts | head -20 && grep -rn "tools.previewsO" src/gallery/messages.ts
  git show befd131154ed6574b688d04038167d428cddb34a:src/gallery/gallery.ts | sed -n 2025,2065p; echo; echo "=== 이 갈래가 바뀐 diff"; git diff befd131154ed6574b688d04038167d428cddb34a...1720f23ec663cdb31465517d479693c087ea0d66 -- src/gallery/gallery.ts | grep -n "keepFocus\|showStatus(said)\|refreshTags" ; tail -2 /private/tmp/claude-501/s/111819006897/scratchpad/rr/check.log
  ```
  결과:
  - 재리뷰 diff는 43개 파일, +1382/−216입니다. 2,730줄을 `sed -n`으로 나눠 모두 읽었습니다.
  - 변경 표와 diff가 같고, merge-base는 main(`0c8d716`)입니다.
- 빌드·시험:

  ```
  (time npm run check) > /private/tmp/claude-501/s/111819006897/scratchpad/rr/check.log 2>&1; echo "exit $?" >> /private/tmp/claude-501/s/111819006897/scratchpad/rr/check.log
  ```
  결과: exit 0, 8분 34초. 타입 검사, 단위 시험 44개 파일 585개, 빌드, 브라우저 시험 336개가 모두 통과했습니다.
  GitHub의 리눅스 확인(실행 50976345687, 같은 코드의 커밋 228f67a) → 실패. 단위 585개 통과, 브라우저 335개 통과, 1개 실패(두 번 모두): `tests/e2e/find-sort.spec.ts:256` → ISSUE-034.
- 경계 값:

  브라우저 시험은 아래 명령의 `<이름>`만 바꿔 한 번씩 돌렸습니다.
  ```
  cd /private/tmp/claude-501/s/111819006897/scratchpad/rr && /Users/hyunseop/Developer/Projects/chrome-bookmarker/.claude/worktrees/project-improvement-review-e49269/node_modules/.bin/playwright test -c /private/tmp/claude-501/s/111819006897/scratchpad/rr/pw.config.ts <이름> 2>&1 | tail -60
  ```
  - 이름과 통과 수: `a-tags` 4, `b-focus` 6, `d-layout` 2, `d2-layout` 2, `c-edges` 11, `f-more` 5, `g-ten` 1, `h-last` 2, `i-rest` 2
  - `tail`의 줄 수는 60, 60, 80, 20, 150, 90, 30, 50, 50이었습니다.
  - 이 시험들은 결과를 적기만 하므로 '통과'가 맞다는 뜻은 아닙니다. 맞고 틀림은 아래에 적었습니다.

  모듈 시험(`$R`은 위 임시 폴더, `$W`는 작업 폴더):
  ```
  $W/node_modules/.bin/esbuild $R/node/entry.ts --bundle --format=esm --platform=neutral --target=es2022 --outfile=$R/node/mods.mjs --log-level=warning && ls -la $R/node && cat $W/tests/unit/helpers/fake-sync-area.ts
  node $R/node/two-sets.mjs 2>&1 | grep -v ExperimentalWarning | grep -v trace-warnings
  node $R/node/tags-changed.mjs 2>&1 | grep -v ExperimentalWarning | grep -v trace-warnings
  node $R/node/stale.mjs 2>&1 | grep -v ExperimentalWarning | grep -v trace-warnings
  ```

  **틀린 것**
  - `#재즈`를 더하고 태그 보기에서 연 뒤 ⌘Z → `되돌렸습니다: ‘A’ 태그 편집` → `#재즈 태그가 없어져 닫았습니다.`
  - 같은 입력, 다른 태그 없음 → 포커스가 갤러리 안 → `body`
  - 태그 10개에서 하나 떼고 다른 PC가 하나 더함 → ⌘Z → 다른 PC의 것 그대로 → 없어짐
  - 이 기기에 `https://a.example/`, 계정에 `…/#top` → 앞의 주소를 바로 북마크 → 계정의 것 → 이 기기의 것
  - 갤러리를 닫은 사이 로그인과 음악→노래 → `0/음악`도 남음 → 없어짐

  **정한 것이 분명하지 않은 것(문제 5)**
  - `모두 열기` 직후 `유튜브로 이어 보기` → 분명하지 않음 → 열리지 않음(1초 뒤에는 열림)
  - 3개를 연 뒤 0.8초와 1.6초에 누름 → 1초 안의 것만 세지 않음(글자대로 읽으면 6탭) → 3탭

  **맞은 것: 태그 되돌리기**
  - `#팝`을 연 채 A의 `#재즈` 편집을 ⌘Z → 알림이 말하고 `#팝`은 열린 채 → 같음
  - 연 `#재즈`를 지우고 ⌘Z → 되돌렸다고 하고 다시 열림 → 같음
  - 연 `#재즈`의 A를 재즈→팝으로 고치고 ⌘Z → `되돌렸습니다: ‘A’ 태그 편집`, 재즈가 돌아옴 → 같음
  - [하나,둘]에서 하나를 뗌, 다른 PC가 셋을 더함 → [하나,둘,셋] → 같음
  - [하나,둘,셋]에서 넷을 더함, 다른 PC가 둘을 뗌 → [하나,셋] → 같음
  - 닫은 뒤 다른 PC가 또 바꿈 → `그 뒤에 다시 바뀌어 되돌릴 것이 없습니다.` → 같음
  - 여기서 더했다가 다시 뗌, 또는 다른 곳이 이미 뗌 → 되돌릴 것으로 세지 않음 → 같음
  - 태그 없음 보기에서 `#재즈`를 더하고 ⌘Z → A가 돌아오고 되돌렸다고 함 → 같음
  - 독에서 태그를 고치고 ⌘Z, 완료를 마우스로 누름 → 독의 태그 단추에 포커스 → 같음

  **맞은 것: 옮기기와 이름**
  - 폴더 공부를 음악으로 옮김 → 다른 곳에서 맨 앞으로 → ⌘Z → 그대로, 되돌릴 것 없음 → 같음
  - A를 음악으로 옮긴 뒤 M1이 지워짐 → ⌘Z → 처음 자리 → 같음
  - B를 두 번 옮기고 ⌘Z 두 번 → 첫 번째는 음악으로, 둘째는 되돌릴 것 없음 → 같음
  - 이름을 첫째→둘째로 바꾸고 ⌘Z(북마크, 폴더) → 첫째, 한 번 더는 없음 → 같음
  - 이름을 바꾸고 바로 지운 뒤 알림이 나오면 ⌘Z → 새 이름으로 묻고 돌아옴 → 같음

  **맞은 것: 저장 공간과 안내**
  - 항목 446 / 447 / 496 / 512개 → 90%부터 경고와 막대 색 → 없음 / 90% / 100% / 100%
  - 남은 썸네일 둘 가운데 하나가 묻는 사이 돌아옴 → 하나만 지움 → `정리했습니다: 썸네일 1개`
  - 자리 31바이트에서 거절된 태그 → 20바이트를 더 비움: 경고 그대로, 폴더 꾸미기 둘을 지움: 저장됨 → 같음
  - 기타 북마크에 빈 폴더만 → 만드는 방법이 보임 → 같음. 깊은 곳에 하나 있으면 없음, 지우면 다시 보임, ⌘Z로 없어짐

  **맞은 것: 단추, 창, 업데이트**
  - 380~1800px을 5px마다, 두 언어, 미리보기 켬·끔 → 타일이 움직이지 않고 main의 줄(CSS로 흉내)보다 밀리지 않음 → 그런 폭 없음
  - 폭 320~1000px 17곳과 가장 좁은 폴더 창(360px) → 단추가 타일 안 → 모두 안
  - 15개 `모두 열기` → 취소 → 바로 다시 누름 → 다시 물음, 탭 0 → 같음. 열면 15탭, 1초 안에 다시 누르면 세지 않음, 1초 뒤 다시 물음
  - 2개를 두 번 누름 → 2탭만 → 같음. 보이는 북마크가 바뀐 뒤 누름 → 바로 열림 → 같음
  - 폴더 창 위에 단축키, 백업, 저장 공간, 초기화, 옮기기, 지우기 창을 열고 Esc → 그 창만 닫힘 → 같음
  - 보지 않은 탭을 닫음 → 업데이트 번호가 남음 → 같음. 두 탭 → 처음 본 탭에서만 알림 → 같음
  - 새 폴더 이름 창과 지우기 물음을 닫자마자 다시 엶 → 각자 제 대답 → 같음
  - 포커스가 없을 때 ⌘Z → `body` 그대로 → 같음

  **맞은 것: 두 벌의 북마크**
  - 음악, 논문, 폰의 열쇠 → 한 벌일 때와 같음 → 같음
  - 로그인, 이 기기 벌이 없어짐, 로그아웃 → `0/음악`의 꾸미기 그대로 → 같음
  - 이 기기의 음악을 노래로 바꾸거나 계정의 폴더로 옮김 → 양쪽 모두 있음 → 같음
  - 둘 다 정확한 주소가 아닌 표기로 바로 북마크 → 계정의 것 → 같음

  **기록만**
  - 두 벌에서 이름을 바꿨다 도로 바꾸면 `0/노래`의 꾸미기가 미룬 것으로 남아 정리되지 않습니다. 나중에 다른 음악이 없어지면 그 색이 돌아옵니다. `DESIGN.md`의 "미룬 것은 있는 폴더의 것"과 맞아 문제로 보지 않았습니다.
  - 북마크바는 하나, 기타는 둘인 트리에서는 열쇠가 달라집니다. 크롬 소스(`DetermineIfNodeShouldBeVisible`)로는 그런 트리가 생기지 않습니다.
- 실행·검증 명령: 없음(볼 것에 들지 않음). zip은 아래로 확인함.

  ```
  T="$(node -p 'require("node:os").tmpdir()')" && echo "$T" && OUT="$T/bc-080-rereview-release" && ZIP="$T/bc-080-rereview-zip" && ls -d "$OUT" "$ZIP" 2>&1; node scripts/build.mjs --release --out "$OUT" && mkdir "$ZIP" && unzip -q release/bookmark-console-0.1.0.zip -d "$ZIP" && diff -rq "$OUT" "$ZIP" && echo "zip과 새 빌드가 같음"; find "$ZIP" -type f | wc -l; find "$ZIP" -name '*.map' | wc -l; grep -rl "sourceMappingURL" "$ZIP" | wc -l; (cd "$ZIP" && find . -type f | sort | xargs ls -la | awk '{print $5, $9}'); git status --short
  ```
  결과: 같음, 파일 20개, 소스맵 0. 두 임시 폴더는 확인한 뒤 지웠습니다.
- 작업 밖 원인으로 막힌 확인:

  - befd131과 main을 실행해 견주기: 사본을 만들지 않으므로 코드로만 봤습니다. 문제 1의 회귀, 문제 3·4가 main과 같은 결과인지는 실행해야 확정됩니다.
  - 크롬OS, 크롬 116~133, 계정과 이 기기의 북마크가 실제로 둘 다 있는 크롬: 기기가 없습니다. 두 벌은 만든 트리로 실제 모듈만 돌렸습니다.
  - 크롬의 '이름순 정렬'로 자리가 바뀐 뒤의 되돌리기: 확장 API로 일으킬 수 없습니다.

리뷰가 돌려준 말을 옮겼다. 결과 없이 읽기만 한 명령 80여 개는 리뷰도 줄여 돌려주었다.

### 발행한 ISSUE

리뷰: ISSUE-029~032(차단), ISSUE-033(권고). A가 GitHub의 결과에서 찾은 것: ISSUE-034(차단). ISSUE-028은 1차를 적은 뒤 A가 리뷰의 시험을 다시 돌리다 찾아 함께 고친 것이다.

## A 3차

대상 커밋: 58dc518 (리뷰: 서브 에이전트. 다시 하는 리뷰: 이전 대상 1720f23, 볼 것 ISSUE-029~037)

문제 1은 아래 '발행한 ISSUE'의 ISSUE-038이다.

### R별 판정

모두 전체 시험 통과가 바탕입니다. 이번 diff가 코드를 건드린 것은 R3, R6, R9, R10, R24뿐입니다.

| R | 판정 | 근거 |
| --- | --- | --- |
| R1~R3 | 참 | `storage-space.spec.ts`, `storage-space.test.ts`, `metadata-store.test.ts`, 저장소별 `forget`. 옮기기를 기다리는 꾸미기는 정리에서 빠짐 |
| R4 | 참 | `playlist-thumbnails.test.ts`, `web-previews.test.ts` |
| R5 | 참 | `backup.spec.ts:259` |
| R6 | 참 | `undo.spec.ts`, `undo.test.ts`, `shortcuts.test.ts`, 아래 경계 값 |
| R7, R8 | 참 | `undo.spec.ts:256`, `:331` |
| R9, R10 | 참 | `find-sort.spec.ts:405~532`, `youtube.test.ts`, 아래 경계 값 |
| R11, R14 | 참 | `welcome.spec.ts`, `background.test.ts`, `update-note.test.ts` |
| R12 | 참 | `web-previews.spec.ts`, `dock-editors.spec.ts` |
| R13 | 참 | `cards.spec.ts:73`, `:86` |
| R15 | 참 | manifest(맥 B, 그 밖 G), `manifest.test.ts`, `shortcuts.spec.ts`(이 맥과 GitHub 리눅스) |
| R16 | 참 | `find-sort.spec.ts:570` |
| R17 | 참 | 필요 없다고 정함(`DESIGN.md:103`). 높이를 잰 값은 기록을 읽기만 함 |
| R18, R19 | 참 | `home.spec.ts`(고대비, `:976`), `contrast.test.ts` |
| R20 | 참 | `home.css`에 `:has()` 규칙이 없음(주석뿐). 14ms→1.5ms는 다시 재지 않음 |
| R21, R22 | 참 | `tags.spec.ts:747~830`, `tag-view.spec.ts`, 037 실행 |
| R23 | 참 | `theme-boot.js` 3,678바이트, `release.test.ts` |
| R24 | 참 | `bookmarks.test.ts`, `folders.spec.ts:499`, 두 벌 실행 |
| R25 | 참 | `docs/PRIVACY.md`의 시행일 2026-12-22(두 언어), 이어 보기 문장, `docs/ROADMAP.md:21`. 이번 diff는 방침을 건드리지 않음 |
| R26 | 참 | main 대비 manifest는 제안 키만 바뀜. `package.json`, `package-lock.json`, `codec.ts`, 백업 코드는 diff 없음 |
| R27 | 참 | ROADMAP의 `[x]`(080)와 남은 까닭, DECISIONS 080 절이 실행한 동작과 맞음 |

IMPLEMENTATION.md 변경 표 94줄은 `git diff --name-status main...대상`과 경로·구분까지 같습니다.

### ISSUE별 확인

| ISSUE | 고쳐짐 | 근거 |
| --- | --- | --- |
| 029 | 예 | 연 태그가 없어져도 `되돌렸습니다: ‘A’ 태그 편집`이 나옴. 남은 태그가 없으면 검색칸, 있으면 그 태그. 경로 단추의 포커스도 남음. 새 문장의 어긋남은 문제 1 |
| 030 | 예 | 갤러리에서 저장된 값까지 확인: `다른PC`가 남고 '그 뒤에 다시 바뀌어 되돌릴 것이 없습니다.' |
| 031 | 예 | 문장을 좁힌 것이 코드와 맞음(`DESIGN.md:118`, DECISIONS, `capture.ts` 주석). 실제 모듈로 10가지 |
| 032 | 예 | 색·글자·모양 모두 두 자리에 남음. 같은 벌에 새로 만든 폴더는 물려받지 않음 |
| 033 | 예 | 단추마다 따로 세고, 세지 않은 누름이 1초를 새로 시작함 |
| 034 | 예 | GitHub에서 첫 번에 통과. CPU 20배 느리게: 기다림을 빼면 3번 중 1번 타일이 없고, 있으면 3번 모두 있음 |
| 035 | 예 | 되돌린 이름, 차례로 같은 이름, 셋째 이름을 거친 것 모두 '자동으로' 뒤 되살아나지 않음. 무작위 400번에서도 없음 |
| 036 | 예 | 여는 동안 검색을 바꾸면 끝난 뒤 바로 열림. 같은 북마크가 다시 그려진 것은 새 누름이 아님 |
| 037 | 예 | ㉠ 단추로 되돌리면 그 태그, 태그 보기를 떠났으면 검색칸. ㉡ 계정만 있는 다른 PC가 옛 자리의 꾸미기를 지우는 한계도 문장대로 |

### 실행한 확인

- 다시 읽기: 같은 diff를 파일별로 다시 본 것과 `cat`·`sed`·`grep`으로 소스·시험·문서를 읽은 명령은 리뷰가 적지 않고 돌려주었습니다(파일을 바꾸지 않는 읽기).

  모두 앞에 `cd /Users/hyunseop/Developer/Projects/chrome-bookmarker/.claude/worktrees/project-improvement-review-e49269 && `를 붙였습니다. `S=/private/tmp/claude-501/s/111819006897/scratchpad`이고, 이 PC의 실행 결과는 S에 있습니다.
- diff:

  ```
  git status --short && git rev-parse HEAD && git log --oneline -20 && ls -la branches/080-feature-finish-roadmap/ && wc -l branches/080-feature-finish-roadmap/*
  git diff --stat 1720f23ec663cdb31465517d479693c087ea0d66...58dc518a7b87bbec3ec5b620f64be0f42c590923 && git diff 1720f23ec663cdb31465517d479693c087ea0d66...58dc518a7b87bbec3ec5b620f64be0f42c590923 | wc -l
  git diff 1720f23ec663cdb31465517d479693c087ea0d66...58dc518a7b87bbec3ec5b620f64be0f42c590923 > /private/tmp/claude-501/s/111819006897/scratchpad/d.diff
  git diff --stat 58dc518a7b87bbec3ec5b620f64be0f42c590923 HEAD
  git diff --name-status main...58dc518a7b87bbec3ec5b620f64be0f42c590923
  git merge-base main 58dc518a7b87bbec3ec5b620f64be0f42c590923; git rev-parse main
  git diff main...58dc518a7b87bbec3ec5b620f64be0f42c590923 -- src/manifest.json
  git diff --stat main...58dc518a7b87bbec3ec5b620f64be0f42c590923 -- package.json package-lock.json scripts vitest.config.ts playwright.config.ts tsconfig.json
  git diff main...58dc518a7b87bbec3ec5b620f64be0f42c590923 --stat -- src/storage/codec.ts src/gallery/backup.ts src/gallery/backup-window.ts
  git diff main...58dc518a7b87bbec3ec5b620f64be0f42c590923 -- src/gallery/shortcuts.ts src/gallery/shortcuts-window.ts | head -120
  git diff main...58dc518a7b87bbec3ec5b620f64be0f42c590923 -- src/gallery/gallery.ts | grep -n "restoreFocus\|keepFocus\|focusLost\|rememberFocus\|focusTarget\|lost"
  git show main:src/gallery/gallery.ts | grep -n "const dropped = \|function refreshTags\|again = card.isConnected\|const lost = document.activeElement"
  git show 1720f23ec663cdb31465517d479693c087ea0d66:src/gallery/gallery.ts | sed -n '2030,2075p'
  ```
  - 결과: 20개 파일, +663 −128. HEAD는 d432289이고 대상 뒤로는 FIXES·ISSUES만 바뀌어, 작업 트리의 코드는 대상과 같습니다.
  - diff는 경로 없이 한 번에 받아 읽었습니다. REVIEW.md 부분만 근거로 쓰지 않으려고 건너뛰었습니다. 같은 diff를 파일별로 다시 본 것과 `cat`·`sed`·`grep`으로 소스·시험·문서를 읽은 명령은 여기 적지 않았습니다. 파일을 바꾸지 않는 읽기입니다.
- 빌드·시험:

  ```
  ( date; time npm run check ) > /private/tmp/claude-501/s/111819006897/scratchpad/check.log 2>&1; echo "exit $?" >> /private/tmp/claude-501/s/111819006897/scratchpad/check.log
  npx playwright test tests/e2e/find-sort.spec.ts -g "a window opened again before Chrome|each button counts its own presses" --repeat-each=3
  gh run list --branch feature/080-finish-roadmap --limit 8
  gh run view 50989092085 --log
  gh run view 50989092085 --json headSha,conclusion,jobs --jq '.headSha, .conclusion, (.jobs[] | .name + " " + .conclusion)'
  ```
  - 결과: exit 0(8분 33초), 반복 6/6 통과, GitHub success.
  GitHub의 리눅스 확인(실행 50989092085, 같은 코드의 커밋 d432289) → 성공. 단위 590개, 브라우저 338개 통과.
- 경계 값:

  ```
  npx vitest run --config $S/unit/vitest.config.ts --root $S/unit --disable-console-intercept
  npx vitest run --config $S/unit/vitest.config.ts --root $S/unit --disable-console-intercept tags-and-pages
  npx playwright test -c $S/e2e/playwright.config.ts focus
  npx playwright test -c $S/e2e/playwright.config.ts focus -g "^(k|m|n|o):|: 태그 없음, the tag undone|: search"
  npx playwright test -c $S/e2e/playwright.config.ts presses
  npx playwright test -c $S/e2e/playwright.config.ts presses -g "p5"
  npx playwright test -c $S/e2e/playwright.config.ts tags
  npx playwright test -c $S/e2e/playwright.config.ts more
  npx playwright test -c $S/e2e/playwright.config.ts cause
  ```
  - 결과: 마지막에는 단위 22개와 브라우저 시험이 모두 끝까지 돌았습니다. 브라우저 시험은 값을 찍어 기대와 견주는 방식이라, 통과 표시만으로는 문제 1이 드러나지 않습니다.
  - 처음에 세 번 실패했고, 모두 제 시험 쪽을 고쳤습니다.
    - `k`: 태그를 떼려면 Backspace를 두 번 눌러야 합니다.
    - `p5`: 물음이 닫힌 바로 그 순간에 눌렀습니다.
    - 무작위 시험: 합쳐지는 것을 한 번 더 그린 뒤에 보게 했습니다(위 032·035의 '닫은 사이' 항목).

  **029** (알림은 모두 `되돌렸습니다: ‘A’ 태그 편집`)
  - 태그 보기, `#힙합`이 남음. 포커스가 연 태그, 목록의 A, 이름 바꾸기·지우기·닫기 단추, 폴더 칩, 독의 태그 단추 → 남은 태그 → 힙합
  - 같은 자리들, 남은 태그 없음 → 검색칸 → 검색칸
  - 연 태그가 B에 남음, 포커스는 A 타일(또는 독의 단추) → B → B
  - 포커스가 처음부터 없음 → 그대로 → `body`
  - 태그 보기 + 검색어: 남은 태그가 보임 / 검색어에 숨음 → 그 태그 / 검색칸 → 같음
  - `태그 없음`(검색어가 있을 때도)에서 A가 빠짐 → B, A뿐이면 검색칸 → 같음
  - 전체의 레일 칩: 다른 태그 있음 / 없음 → 남은 칩 / 검색칸 → 같음
  - 경로의 가운데 단추: 태그 되돌리기, 그 폴더의 이름이 밖에서 바뀜 → 그 단추 → 같음
  - **전체·북마크 검색 결과에서 A 타일, B도 보임 → B → 검색칸 (문제 1)**. A뿐이면 → 검색칸 → 검색칸

  **030**
  - 10개에서 1개 뗌 + 밖에서 1개(타일, 독), 2개 뗌 + 밖에서 1개 → 그대로 + 안내 → 같음. 다음 ⌘Z는 '되돌릴 것이 없습니다.'
  - 2개 떼고 1개 더함 + 밖에서 1개 → 아무것도 안 바뀜 → 같음
  - 되돌리면 꼭 10개 → 되돌려지고 밖의 것은 남음 → 같음
  - `Jazz`를 떼고 밖에서 `jazz` → 한 태그로 셈 → 되돌려져 `Jazz` 하나, 잃은 태그 없음
  - 편집기를 닫은 뒤 밖에서 바뀜 → 되돌릴 것 없음 → 같음

  **031**
  - 그 주소가 이 기기에만 있고 계정은 `#top` → 이 기기 것 → 같음
  - 둘 다 그 주소 / 둘 다 다른 표기 / 검색이 실패함 → 계정 것 → 같음
  - 이 기기에만 다른 표기 → 그것, 없음 → 없음, `syncing`이 없는 크롬 → 첫 것 → 같음

  **032, 035, 037 ㉡** (실제 모듈, 색·글자·모양)
  - 닫은 사이 로그인 + 이름 바꾸기 / 다른 자리로 옮기기 / 윗폴더 이름 바꾸기 → 둘 다 가짐 → 같음
  - 계정의 폴더가 다른 자리, 같은 벌의 새 폴더, `syncing` 없음 → 새 폴더는 물려받지 않음 → 같음
  - 다르게 꾸미고 되돌린 뒤 어느 쪽에든 적용 또는 '자동으로' → 기다리던 것이 오지 않음 → 같음
  - 기다리다 제 이름을 가짐 → 제 것이 옴 → 같음
  - 닫은 사이 다른 이름의 둘을 같은 새 이름으로 → 보이는 것은 맞음. 옛 자리의 것은 다음에 그릴 때 합쳐짐. 그 전에 '자동으로'를 누르면 옛 이름에 남아, 그 이름으로 되돌릴 때 보임. `DESIGN.md:116`의 '옮겨 오지 않는다'와 어긋나지 않아 문제로 세지 않음

  **033, 036**
  - 같은 단추 0, +0.3, +0.8, +0.9, +1.1초 → 열림, 무시 셋, 열림 → 같음
  - 모두 열기 0.1초 뒤 이어 보기 → 열림 → 같음
  - 다른 검색어라도 같은 북마크 / 밖의 변경으로 다시 그려짐 → 무시 → 같음
  - 다른 북마크, 하나 늘어남, 다른 태그를 엶 → 바로 열림 → 같음
  - 여는 동안 5초 뒤 누름 → 무시, 끝나고 0.9초 뒤 같은 것 → 무시, 다른 것 → 열림 → 같음
  - 15개 물음에 Esc 또는 취소 → 다시 물음 → 50ms 뒤 다시 물음(닫히는 바로 그 순간의 누름은 무시될 수 있음)
  - 연 직후 1초 안에 정렬만 바꿔 누름 → 문장이 차례를 따로 말하지 않음 → 바로 열림. '보이는 채'를 보이는 그대로로 읽어 문제로 세지 않음

  **037 ㉠:** 이름 바꾸기·합치기·지우기를 알림 단추(마우스, 키보드)로 되돌림 → 그 태그, 태그 보기를 떠났으면 검색칸 → 12가지 모두 같음
- 실행·검증 명령: 없음(볼 것에 들지 않음)
- 작업 밖 원인으로 막힌 확인:

  - 계정과 이 기기의 북마크가 실제로 둘인 크롬: 시험용 크롬에 계정이 없어 흉내 낸 트리와 실제 모듈로만 봤습니다.
  - FIXES.md의 '고치기 전 코드에서는 실패함': 다른 커밋으로 옮기지 않아 실행하지 않았습니다. 034만 기다림을 뺀 같은 순서로 재현했습니다.

리뷰의 참고(볼 것 밖, 문제로 세지 않음):

- 검색 결과에서 타일의 편집기로 태그를 떼어 그 타일이 빠지면 포커스가 `body`로 갑니다. main에도 같은 조건이 있습니다(코드로만 봄).
- `release/`의 zip과 그림은 13:56에 1720f23으로 만든 것이라 58dc518의 고침이 없습니다. 제출 전에 다시 만들어야 합니다.
- 저장소 파일은 바꾸지 않았습니다(`git status --short` 비어 있음). 임시 파일은 S의 `unit/`, `e2e/`, `d.diff`, `check.log`, `diff-names.txt`, `table-names.txt`입니다.

리뷰가 돌려준 말을 옮겼다.

### 발행한 ISSUE

리뷰: ISSUE-038(차단).

## A 4차

대상 커밋: ecfd426 (리뷰: 서브 에이전트. 다시 하는 리뷰: 이전 대상 58dc518, 볼 것 ISSUE-038)

아래의 차단 1~5는 '발행한 ISSUE'의 ISSUE-039~043이고, 권고 1은 ISSUE-044다. 리뷰의 글에서 `W` = `/Users/hyunseop/Developer/Projects/chrome-bookmarker/.claude/worktrees/project-improvement-review-e49269`, `S` = `/private/tmp/claude-501/s/111819006897/scratchpad/rv4`다.

### R별 판정

이번 diff의 소스는 `rememberFocus` 5줄뿐이고 CSS·문서(`docs/`)·manifest·package는 바꾸지 않았습니다. 바탕은 이번 전체 시험의 통과이고, 아래는 R을 직접 보는 시험입니다.

| R | 판정 | 근거 |
| --- | --- | --- |
| R1, R3 | 참 | `storage-space.spec.ts:68·113·135·166·241`, 단위 `storage-space` |
| R2 | 참 | `storage-space.spec.ts:251`, `tags.spec.ts:390` |
| R4 | 참 | 단위 `playlist-thumbnails.test.ts:136`, `web-previews.test.ts:424` |
| R5 | 참 | `backup.spec.ts:259` |
| R6 | 참 | `undo.spec.ts:46·73·178·222·241·287·360`, 내 ⌘Z 시험. 설계 문장과 다른 곳은 차단 3~5 |
| R7, R8 | 참 | `undo.spec.ts:308`, `:383` |
| R9, R10 | 참 | `find-sort.spec.ts:405·440·473·496·532` |
| R11, R14 | 참 | `welcome.spec.ts:156`, `:48` |
| R12, R13 | 참 | `web-previews.spec.ts:101·130`, `cards.spec.ts:73·86` |
| R15 | 참 | 단위 `manifest`, main과의 manifest diff(Alt+Shift+G, 맥은 Alt+Shift+B) |
| R16 | 참 | `find-sort.spec.ts:570` |
| R17 | 참 | `src`에 `grid-auto-rows` 없음(뺀 까닭은 DECISIONS), `folders.spec.ts:412` |
| R18, R19 | 참 | `home.spec.ts:918`, `:976`, 단위 `contrast` |
| R20 | 참 | 끄는 중 안내의 규칙에 `:has()` 없음(`styles/home.css:69~`), `show-switch.spec.ts:391`. 3,000개에서 다시 재지는 않음 |
| R21 | 참 | `tags.spec.ts:747·803·830` |
| R22 | 참 | `tag-view.spec.ts:475`, 내 시험(합치기·이름 바꾸기를 태그 보기 밖에서 되돌림) |
| R23 | 참 | 단위 `release`, `theme-boot.js` 3,678바이트 |
| R24 | 참 | `folders.spec.ts:499`, 단위 `bookmarks`·`folder-colors`·`folder-carry` |
| R25 | 참 | `docs/PRIVACY.md`에 Limited Use 문장(5·43줄), 시행일 2026-12-22 |
| R26 | 참 | package 파일이 main과 같음, manifest는 제안 키만 다름 |
| R27 | 참 | 이번에 바뀐 동작과 어긋나는 문장 없음(DECISIONS 302, 764~769줄과 CHANGELOG 다시 읽음). 권고 1 참고 |

### ISSUE별 확인

ISSUE-038: 예

- 검색 결과에서 포커스가 있던 타일이 태그 편집의 ⌘Z로 빠지면 그 자리에 온 타일로 갑니다. 전체·북마크, `재즈`·`#재즈`, 1000·1440px, 타일 링크·태그 단추·독의 태그 단추를 섞은 16가지가 모두 맞습니다.
- 한 번 더 ⌘Z를 누르면 '되돌릴 것이 없습니다.'가 나오고 검색칸의 글자는 그대로입니다(따라오던 문제도 없어짐).
- FIXES.md의 "세 경우 모두 고치기 전 코드에서는 실패함"은 맞습니다. 새 시험의 세 부분을 나눠 돌리니 고치기 전 조건에서 셋 다 실패, 지금은 셋 다 통과합니다.
- CPU를 20배 느리게 해도 세 번 모두 통과합니다. GitHub의 전체 시험도 HEAD 6a6ceb8(소스가 대상 커밋과 같음)에서 성공입니다.
- 같은 증상이 남는 입력이 하나 있습니다(차단 4, 열 수 없는 북마크).

견줄 때 쓴 것:

견줄 때 쓴 "고치기 전 조건"은 이번 빌드(`W/dist`)를 `S/ext-old`로 복사해 `rememberFocus`의 `lost` 조건 한 줄만 되돌린 것입니다(diff로 한 줄만 다른 것을 확인). main이나 앞 커밋의 사본이 아닙니다.

### 실행한 확인

모두 `W`에서 실행했습니다(앞에 `cd W && `가 붙은 것 포함). 스크립트 본문은 `(본문 생략)`으로 뺐습니다.

- 다시 읽기:

  Read 도구로 `DESIGN.md`, `IMPLEMENTATION.md`, 잘려 저장된 diff 출력을 읽었고, 셸로는 아래를 읽었습니다. 이 묶음만은 명령을 한 줄씩 옮기지 않고 대상으로 적습니다.
  - `sed -n`·`cat`·`grep -n`·`awk`: `src/gallery/`의 `gallery.ts`, `render.ts`, `search.ts`, `dock.ts`, `undo.ts`, `folder-windows.ts`, `tag-editor.ts`, `inline-edit.ts`, `open-all.ts`, `bookmarks.ts`, `messages.ts`, `index.html`, `styles/*.css`
  - `tests/e2e/`의 `fixtures.ts`, `undo.spec.ts`, `home.spec.ts`, `tests/unit/release.test.ts`, `playwright.config.ts`, `vitest.config.ts`, `package.json`, `scripts/build.mjs`
  - `ISSUES.md`, `FIXES.md`, `docs/`의 `DECISIONS.md`, `HANDOFF.md`, `PRIVACY.md`, `ROADMAP.md`, `CHANGELOG.md`, `.workflow/PROJECT_CONTEXT.md`의 "실행·검증 명령" 절
  - `check.log`에서 시험 이름 뽑기, `ps`·`uptime`·`git worktree list`로 다른 시험이 도는지 보기, 임시 폴더의 앞선 시험 설정 읽기
- diff:

  ```
  git status --short && git log --oneline -8 && ls -la branches/080-feature-finish-roadmap/ && wc -l branches/080-feature-finish-roadmap/*.md
  git diff 58dc518a7b87bbec3ec5b620f64be0f42c590923...ecfd42618ee1207e775229ba3a5425d79f461ab3 --stat; echo; git diff 58dc518a7b87bbec3ec5b620f64be0f42c590923...ecfd42618ee1207e775229ba3a5425d79f461ab3
  git status --short && git diff --stat ecfd42618ee1207e775229ba3a5425d79f461ab3 HEAD && grep -n "rememberFocus\|focusLost\|keepTagFocus\|focusTarget\|focusableTiles\|restoreFocus\|keepFocus" src/gallery/*.ts
  git diff --name-status main...ecfd42618ee1207e775229ba3a5425d79f461ab3 | awk '{print $1"\t"$2}' | sort -k2 > /private/tmp/claude-501/s/111819006897/scratchpad/rv4/names.txt; sed -n '/^## 변경 표/,/^## 설계와/p' branches/080-feature-finish-roadmap/IMPLEMENTATION.md | grep '^| `' | awk -F'|' '{gsub(/[` ]/,"",$2); gsub(/ /,"",$3); s=($3=="생성")?"A":($3=="수정")?"M":($3=="삭제")?"D":$3; print s"\t"$2}' | sort -k2 > /private/tmp/claude-501/s/111819006897/scratchpad/rv4/table.txt; wc -l /private/tmp/claude-501/s/111819006897/scratchpad/rv4/names.txt /private/tmp/claude-501/s/111819006897/scratchpad/rv4/table.txt; diff /private/tmp/claude-501/s/111819006897/scratchpad/rv4/names.txt /private/tmp/claude-501/s/111819006897/scratchpad/rv4/table.txt && echo "table matches the diff"; git merge-base main ecfd42618ee1207e775229ba3a5425d79f461ab3; git rev-parse main; git log --format='%h %an <%ae> %s' 58dc518..HEAD
  git show main:src/gallery/gallery.ts | grep -n "const dropped = " -B 14 -A 14; git diff main...ecfd42618ee1207e775229ba3a5425d79f461ab3 --stat -- src/gallery/tag-editor.ts src/gallery/inline-edit.ts; git show main:src/gallery/gallery.ts | grep -n "const lost = document.activeElement" -B 14 -A 26
  git diff --word-diff=plain 58dc518a7b87bbec3ec5b620f64be0f42c590923...ecfd42618ee1207e775229ba3a5425d79f461ab3 -- branches/080-feature-finish-roadmap/DESIGN.md branches/080-feature-finish-roadmap/IMPLEMENTATION.md; awk '/^## ISSUE-038/{p=1} p' branches/080-feature-finish-roadmap/ISSUES.md; awk '/^## ISSUE-038/{p=1} p' branches/080-feature-finish-roadmap/FIXES.md
  git log --oneline -S"tagTileOf(openTagKey) ??" -- src/gallery/gallery.ts | cat; git log --oneline -S"hands focus to the first tag shown" -- src/gallery/gallery.ts | cat; git diff main...ecfd42618ee1207e775229ba3a5425d79f461ab3 -- src/gallery/gallery.ts | grep -n "^[-+].*\(focusTile\|reveal(\|preventScroll\|rememberFocus\|focusLost\|TILE_FOCUS\)" ; git show main:src/gallery/gallery.ts | grep -n "async function restoreDeleted\|async function moveBack\|async function undoTag\|focusBeforeToast\|keepTagFocus()"
  gh run list --branch feature/080-finish-roadmap --limit 8 --json headSha,status,conclusion,workflowName,createdAt,databaseId 2>&1 | head -60; git status --short; git rev-parse HEAD; git branch -r --contains ecfd42618ee1207e775229ba3a5425d79f461ab3 | cat
  git status --short; git rev-parse HEAD; ls -la dist | head -5; git diff --stat ecfd42618ee1207e775229ba3a5425d79f461ab3 HEAD | cat; ps -axo pid,etime,command | grep -iE "playwright|Chromium.app" | grep -v grep | cut -c1-150 | head
  sed -n 60,82p /private/tmp/claude-501/s/111819006897/scratchpad/rv4/check.log | cut -c1-140; grep -n "Mod\|limited\|제한적" docs/PRIVACY.md | cut -c1-200 | head -8; git diff --stat 58dc518a7b87bbec3ec5b620f64be0f42c590923...ecfd42618ee1207e775229ba3a5425d79f461ab3 | cat; git diff --stat main...ecfd42618ee1207e775229ba3a5425d79f461ab3 -- src/manifest.json package.json package-lock.json | cat; git diff main...ecfd42618ee1207e775229ba3a5425d79f461ab3 -- package.json src/manifest.json | cat
  ```
  결과: 작업 트리는 처음과 끝 모두 비어 있음. diff는 7개 파일 +322 −23. IMPLEMENTATION.md 변경 표 94줄이 name-status 94줄과 경로·구분까지 같음. merge-base는 main(0c8d716)과 같음. HEAD는 대상 커밋과 FIXES.md·ISSUES.md만 다름. 커밋 메시지 규칙 맞음. GitHub는 6a6ceb8 success(실행 50999004545).
- 빌드·시험:

  ```
  mkdir -p /private/tmp/claude-501/s/111819006897/scratchpad/rv4 && cd /Users/hyunseop/Developer/Projects/chrome-bookmarker/.claude/worktrees/project-improvement-review-e49269 && ( date; time npm run check ) > /private/tmp/claude-501/s/111819006897/scratchpad/rv4/check.log 2>&1; echo "exit $?" >> /private/tmp/claude-501/s/111819006897/scratchpad/rv4/check.log
  ```
  결과: exit 0, 타입 검사 통과, 단위 44개 파일 590개 통과, `built dist/`, 브라우저 339개 통과, 8분 38초.
  GitHub의 리눅스 확인(실행 50999004545, 같은 코드의 커밋 6a6ceb8) → 성공. 단위 590개, 브라우저 339개 통과.
- 경계 값:

  내 시험 (`S=/private/tmp/claude-501/s/111819006897/scratchpad/rv4`, `R=W`)

  ```
  R=/Users/hyunseop/Developer/Projects/chrome-bookmarker/.claude/worktrees/project-improvement-review-e49269; E=/private/tmp/claude-501/s/111819006897/scratchpad/rv4/e2e; mkdir -p $E && ln -sfn $R/node_modules $E/node_modules; cat > $E/… (본문 생략: package.json, playwright.config.ts, base.ts와 시험 파일들)
  sed -n 1,30p $S/check.log | cut -c1-160; grep -n "Test Files\|Tests \|flaky\|skipped\|built" $S/check.log; cd $R && git status --short; git rev-parse HEAD
  cp -R $R/dist $S/ext-new && cp -R $R/dist $S/ext-old
  grep -n "focusLost() || inDock\|const lost = " $S/ext-new/gallery/gallery.js
  python3 - (본문 생략: ext-old의 조건 한 줄을 되돌림); diff $S/ext-new/gallery/gallery.js $S/ext-old/gallery/gallery.js
  cd $S/e2e && EXT=$S/ext-new npx playwright test k-undo 2>&1 | tee $S/k-undo.new.log | grep -v "^$" | cut -c1-220
  cd $S/e2e && EXT=$S/ext-new npx playwright test k-undo -g "k2|k3" 2>&1 | tee $S/k-undo2.new.log | grep -v "^$" | cut -c1-220
  cd $S/e2e && EXT=$S/ext-new npx playwright test k-other k-tags 2>&1 | tee $S/k-other.new.log | grep -v "^$" | cut -c1-240
  cd $S/e2e && EXT=$S/ext-new npx playwright test e-editor 2>&1 | tee $S/e-editor.new.log | grep -v "^$" | cut -c1-240
  cd $S/e2e && EXT=$S/ext-new npx playwright test o-elsewhere 2>&1 | tee $S/o-elsewhere.new.log | grep -v "^$" | cut -c1-240
  cd $S/e2e && for V in new old; do echo "== ext-$V"; EXT=$S/ext-$V npx playwright test p-press 2>&1 | tee $S/p-press.$V.log | grep -v "^$" | cut -c1-240; done
  cd $S/e2e && for V in new old; do echo "== ext-$V"; EXT=$S/ext-$V npx playwright test p-press -g p2 2>&1 | tee $S/p-press2.$V.log | grep -v "^$" | cut -c1-240; done
  cd $S/e2e && for V in new old; do echo "== ext-$V"; EXT=$S/ext-$V npx playwright test e-editor -g e2 2>&1 | tee $S/e2.$V.log | grep -v "^$" | cut -c1-240; done
  cd $S/e2e && EXT=$S/ext-new npx playwright test o-elsewhere -g "o1|o2" 2>&1 | tee $S/o-elsewhere2.new.log | grep -v "^$" | cut -c1-240
  cd $S/e2e && for V in new old; do echo "== ext-$V"; EXT=$S/ext-$V npx playwright test r-repo 2>&1 | tee $S/r-repo.$V.log | grep -v "^$" | cut -c1-200; done
  cd $S/e2e && EXT=$S/ext-old npx playwright test k-other k-tags 2>&1 | tee $S/k-other.old.log | grep "SAME\|DIFF\|SEEN\|passed\|failed\|✓\|✘\|Error:" | cut -c1-220 > $S/k-other.old.txt
  grep "SAME\|DIFF\|SEEN" $S/k-other.new.log | cut -c1-220 > $S/k-other.new.txt; grep "SAME\|DIFF\|SEEN" $S/k-other.old.txt > $S/k-other.old2.txt
  diff $S/k-other.new.txt $S/k-other.old2.txt && echo "same lines on both builds"; tail -4 $S/k-other.old.txt
  cd $S/e2e && EXT=$S/ext-old npx playwright test e-editor -g e1 2>&1 | tee $S/e1.old.log | grep "SAME\|DIFF\|SEEN\|passed\|failed\|✓\|✘\|Error:" | cut -c1-220 > $S/e1.old.txt
  grep "e1 " $S/e-editor.new.log | grep "SAME\|DIFF\|SEEN" | cut -c1-220 > $S/e1.new.txt; grep "SAME\|DIFF\|SEEN" $S/e1.old.txt > $S/e1.old2.txt
  diff $S/e1.new.txt $S/e1.old2.txt; tail -3 $S/e1.old.txt
  cd $S/e2e && for V in new old; do echo "== ext-$V"; EXT=$S/ext-$V npx playwright test t-toast 2>&1 | tee $S/t-toast.$V.log | grep -v "^$" | cut -c1-240; done
  cd $S/e2e && for V in new old; do echo "== ext-$V"; EXT=$S/ext-$V npx playwright test v-more 2>&1 | tee $S/v-more.$V.log | grep -v "^$" | cut -c1-240; done
  cd $S/e2e && for V in new old; do echo "== ext-$V"; EXT=$S/ext-$V npx playwright test x-scroll 2>&1 | tee $S/x-scroll.$V.log | grep -v "^$" | cut -c1-240; done
  cd $S/e2e && for V in new old; do echo "== ext-$V"; EXT=$S/ext-$V npx playwright test y-scroll 2>&1 | tee $S/y-scroll.$V.log | grep -v "^$" | cut -c1-240; done
  cd $S/e2e && EXT=$S/ext-old npx playwright test o-elsewhere 2>&1 | tee $S/o-elsewhere.old.log | grep "SAME\|DIFF\|SEEN\|passed\|failed\|✓\|✘\|Error:" | cut -c1-220 > $S/o.old.txt
  { grep -h "SAME\|DIFF\|SEEN" $S/o-elsewhere2.new.log; grep -h " o3 " $S/o-elsewhere.new.log | grep "SAME\|DIFF\|SEEN"; } | cut -c1-220 > $S/o.new2.txt; grep "SAME\|DIFF\|SEEN" $S/o.old.txt > $S/o.old2.txt
  diff $S/o.new2.txt $S/o.old2.txt; tail -4 $S/o.old.txt
  cd $S/e2e && EXT=$S/ext-new npx playwright test z-slow 2>&1 | tee $S/z-slow.new.log | grep -v "^$" | cut -c1-220
  cd $S/e2e && for V in new old; do echo "== ext-$V"; EXT=$S/ext-$V npx playwright test w-button 2>&1 | tee $S/w-button.$V.log | grep -v "^$" | cut -c1-220; done
  ```
  결과:
  - `k-undo`: 다시 돌린 것까지 k1 64줄·k2 21줄·k3 5줄·k4 5줄 모두 기대대로
  - `k-other`·`k-tags`: 맞음 15줄, 다름 14줄(차단 3의 6, 차단 4의 6, 차단 5의 2), 결과만 1줄. 두 빌드의 줄이 모두 같음
  - `e-editor` e1: 맞음 19줄, 다름 2줄(6절의 작업 밖 원인), 결과만 4줄. e2: 차단 1
  - `o-elsewhere`: 맞음 38줄, 결과만 3줄. 고치기 전 조건에서는 타일이 빠지는 경우가 `body`
  - `t-toast`: 맞음 4, 다름 4(차단 3). 두 빌드 같음
  - `v-more`: 모두 맞음. 두 빌드 같음
  - `x-scroll`·`y-scroll`: 차단 2와 차단 5 ㉠
  - `r-repo`: 지금 3개 통과, 고치기 전 조건 3개 실패
  - `z-slow`: 3개 통과
  - `w-button`: 다름 2(차단 3). 두 빌드 같음
  - `p-press`: 6절의 작업 밖 원인

  맞은 것:
  - ⌘Z, 섞은 16가지 → B → B. 알림 '되돌렸습니다: ‘A’ 태그 편집', 한 번 더 누르면 되돌릴 것 없음
  - A·B·C의 가운데 B가 빠짐 → C → C / 마지막 C가 빠짐 → 앞의 B(046) → B / 하나뿐인 A → `#search` → `#search`(독에서도)
  - 포커스가 다른 타일 C, 없음, 설정, 레일의 남는 태그에 있음 → 그대로 → 그대로
  - 포커스가 있던 '모두 열기'가 태그 되돌리기로 없어짐 → `#search` → `#search`
  - 옮겨 간 뒤 → 와 Delete → B에서 이어짐 → B에서 이어짐
  - 중복 보기, 이름으로 아직 찾히는 타일, 폴더 창에 같은 북마크가 있을 때 → 제자리 타일 → 맞음
  - 태그 합치기를 되돌림(B 남음) → B → B / 이름 바꾸기·합치기를 되돌림(남은 것 없음) → `#search` → `#search`
  - 편집기로 태그를 뗌(Escape·Enter·완료, 두 폭, 두 보기) → B → B / 남은 것 없음 → 포커스 없음 → 없음
  - 다른 PC가 뗌(링크·단추·독, 하나·둘 한꺼번에·마지막, 편집기가 열린 동안) → 다음 타일 → 맞음 / 남은 것 없음 → 포커스 없음 → 없음
  - 300개에서 화면 밖의 타일이 결과에 **남는** 변경 → 포커스·스크롤 그대로 → 그대로
  - 이름 바꾸기·옮기기를 되돌림(B 남음) → B → B, 단추로 옮겨 나감·다른 곳에서 이름이 바뀜 → B → B
  - 태그 보기 + 검색어로 다른 태그가 숨음 → 보이는 태그, 없으면 `#search` → 맞음

  기대와 다른 것: 차단 3(두 폭의 세 가지와 단추), 차단 4(여섯), 차단 5(둘). 차단 1·2는 기대가 정해지지 않은 것입니다.

  기대를 정하지 않고 결과만 적음(고치기 전 조건과 같음): 지우기 확인 창이 열린 동안 다른 PC가 태그를 뗀 뒤 Escape → `body` / 폴더 창의 폴더가 다른 곳에서 지워짐 → `body` / 태그 보기에서 재즈 아래 A에 포커스 → ⌘Z → 록

  처음 실행에서 k2·k3·e2·o1·o2는 제 시험의 잘못(갤러리의 늦은 저장보다 먼저 쓴 다른 PC 흉내, 검색어 가정, 시간 제한)으로 끝까지 가지 못해, 고쳐서 다시 돌렸습니다. `v2`의 DIFF 두 줄은 B의 이름이 그때 `재즈 B`였던 제 표기 문제로, 결과는 맞습니다.
- 실행·검증 명령: 없음(볼 것에 들지 않음)
- 작업 밖 원인으로 막힌 확인:

  - 막힌 확인: 없음
  - 1000px 이하에서 타일 위의 편집기를 다른 곳을 눌러 닫으면, 포커스가 누른 곳이 아니라 타일로 갑니다. 아무것도 바꾸지 않고 검색칸을 누르면 두 빌드 모두 타일 A로 갑니다. 태그를 떼어 빠진 뒤면 고치기 전 조건에서는 `body`, 지금은 다음 타일입니다. 어느 쪽도 친 글자가 검색칸에 들어가지 않습니다. `tag-editor.ts`·`inline-edit.ts`가 main과 같고 `gallery.ts`의 `dropped` 조건도 같아 main에도 있을 것으로 보지만, main에서 실행하지는 않았습니다.

남긴 것:

- 저장소 파일은 바꾸지 않았고 커밋도 하지 않았습니다. `npm run check`가 `dist/`와 `test-results/`를 다시 만들었습니다(둘 다 git이 무시하는 결과물).
- 임시 파일은 `/private/tmp/claude-501/s/111819006897/scratchpad/rv4/`에만 있고 지워도 됩니다. 재현하려면 그 안의 `e2e/`에서 위 명령을 쓰면 됩니다.
- 실제 크롬에서 손으로 보는 확인은 하지 않았습니다.

리뷰가 돌려준 말을 옮겼다. 작업 밖 원인의 둘째 것은 막힌 확인이 아니라 main에도 있던 문제다. A가 main의 사본에서도 같은 것을 보아 ISSUE-045로 적었다.

### 발행한 ISSUE

리뷰: ISSUE-039~043(차단), ISSUE-044(권고). A가 더한 것: ISSUE-045(권고).

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
