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

## 최종 확인

대상 커밋: 없음

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [ ] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [ ] |
| 남은 ISSUE 없음 | [ ] |
| 기록 문서가 실제 변경과 맞음 | [ ] |
| 병합 허가 | [ ] |
