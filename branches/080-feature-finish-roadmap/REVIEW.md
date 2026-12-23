# 080 로드맵에 남은 일 고침
상태: 병합 가능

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

## A 5차

대상 커밋: 4a3d05b (리뷰: 서브 에이전트. 다시 하는 리뷰: 이전 대상 ecfd426, 볼 것 ISSUE-039~045. 사용 한도로 한 번 멈춰, 멈춘 곳부터 이어서 하게 했다)

아래의 문제 1~4는 '발행한 ISSUE'의 ISSUE-046~049다. '4절'은 아래의 '경계 값'이다. 리뷰의 글:

`W`=/Users/hyunseop/Developer/Projects/chrome-bookmarker/.claude/worktrees/project-improvement-review-e49269
`S`=/private/tmp/claude-501/s/111819006897/scratchpad

견준 빌드는 셋입니다.
- 새 것: 이번 check가 만든 `W/dist`를 복사한 `S/rv5/ext-new`
- 이전 대상: `S/rv4/ext-new`. 새 것과의 차이가 이번 소스 diff와 같습니다.
- main: `S/ext-main`. 전에 만들어 둔 사본이고, 소스맵의 소스 51개가 모두 main과 같습니다. 새 사본은 만들지 않았습니다.

### R별 판정

R27만 거짓입니다. 이번 diff의 소스는 `gallery.ts`·`inline-edit.ts`·`tag-editor.ts`의 포커스뿐입니다. 아래 시험은 모두 이번 전체 시험에서 통과했습니다.

| R | 판정 | 근거 |
| --- | --- | --- |
| R1 | 참 | `storage-space.spec.ts:68`, 단위 `storage-space` |
| R2 | 참 | `storage-space.spec.ts:251`, `tags.spec.ts:390` |
| R3 | 참 | `storage-space.spec.ts:68·113·135·166·241` |
| R4 | 참 | 단위 `playlist-thumbnails.test.ts:136`, `web-previews.test.ts:424` |
| R5 | 참 | `backup.spec.ts:259` |
| R6 | 참 | `undo.spec.ts:46·73·178·222·241·350·423`, 단위 `undo`·`shortcuts`. 문제 1·2·4는 되돌린 뒤 포커스의 설계 문장이고 R6의 문장은 충족 |
| R7 | 참 | `undo.spec.ts:371` |
| R8 | 참 | `undo.spec.ts:446` |
| R9 | 참 | `find-sort.spec.ts:405·440·496·532` |
| R10 | 참 | `find-sort.spec.ts:473·532`, 단위 `youtube` |
| R11 | 참 | `welcome.spec.ts:156`, 단위 `background`·`update-note` |
| R12 | 참 | `web-previews.spec.ts:101·130` |
| R13 | 참 | `cards.spec.ts:73·86` |
| R14 | 참 | `welcome.spec.ts:48`(94~102줄이 툴바 고정) |
| R15 | 참 | `src/manifest.json`(기본 Alt+Shift+G, mac Alt+Shift+B), 단위 `manifest` |
| R16 | 참 | `find-sort.spec.ts:570` |
| R17 | 참 | 규칙을 뺀 까닭이 `DECISIONS.md:789`에 있고 `folders.spec.ts:412` 통과 |
| R18 | 참 | `home.spec.ts:874`·`:918`, `forced-colors.css:63` |
| R19 | 참 | 단위 `contrast`의 포커스 테두리 둘, `home.spec.ts:976` |
| R20 | 참 | `home.css`에 `:has()` 없음(72줄 주석), 끌기 시험 통과 |
| R21 | 참 | `tags.spec.ts:747·803·830` |
| R22 | 참 | `tag-view.spec.ts:475`. 편집기를 연 채 눌러도 검색칸 |
| R23 | 참 | `release.test.ts:93~95`, `dist/gallery/theme-boot.js` 3,678바이트 |
| R24 | 참 | `folders.spec.ts:499`, 단위 `bookmarks`의 넷 |
| R25 | 참 | `docs/PRIVACY.md`에 한·영 문장, 시행일 2026-12-22 = 그 문장을 넣은 커밋 befd131의 날 |
| R26 | 참 | manifest의 차이는 제안 키뿐, `package.json`·lock 차이 없음, 최소 크롬 116, `backup.ts` 안 바뀜 |
| R27 | **거짓** | ROADMAP과 CHANGELOG는 맞음. `DECISIONS.md:768`(문제 1)과 `:783`(문제 3)이 실제와 다름 |

### ISSUE별 확인

| ISSUE | 고쳐졌나 | 근거 |
| --- | --- | --- |
| 039 | 예 | `DESIGN.md:84`에 이름이 들어갔고 실제와 맞음. F2·단추 × Enter·빈 곳·Tab·검색칸, 다른 곳에서 바꾼 이름까지 1000·1440 |
| 040 | 예 | 타일이 화면 밖이면 다른 곳에서 태그·이름·지우기 × 링크·단추·독 모두 스크롤 그대로. 폴더 창의 목록과 멀리 내려간 편집기도 같음. 1px이라도 보이면 전처럼 스크롤 |
| 041 | 예 | `DESIGN.md:82`·`:83`이 실제와 맞음. 이름·옮기기·새 폴더를 되돌려 남은 타일이 없으면 `body`, 있으면 그 자리의 타일. 태그의 되돌리기는 검색칸 |
| 042 | 예 | 적힌 입력(⌘Z, 편집기 Escape·Enter, 다른 PC) 모두 옆 타일. 여기서 지우기, 북마클릿 둘, 태그 없음, 태그 보기, 폴더 창도 맞음. 이웃한 두 입력은 문제 4 |
| 043 | 예 | 적힌 두 입력의 문장(`:79`)이 실제와 맞음. 옆 줄 `:80`은 문제 2 |
| 044 | 예 | `CHANGELOG.md:51`·`:52`. "(전에는 사라졌습니다)"도 main 빌드에서 확인 |
| 045 | 예 | 검색칸을 누르고 친 글자가 들어감. 설정·새 폴더·다른 타일·태그·Tab·다른 폴더 창도 누른 곳으로 감. 다만 이 고침이 문제 1을 만들었고 문장은 문제 3 |

- FIXES의 "고치기 전 코드에서는 실패함"도 맞습니다. 새 시험 셋(`edit-flow.spec.ts:114`, `undo.spec.ts:287`·`:314`)은 이전 빌드에서 실패하고 새 빌드에서 통과합니다.
- `IMPLEMENTATION.md` 변경 표 97줄은 `git diff --name-status main...대상` 97줄과 경로·구분까지 같습니다.

### 실행한 확인

- `cd`가 없는 것은 `W`에서 실행했습니다. 두 경로만 `W`·`S`로 바꿔 적었고, 시험 원문은 `(본문 생략)`입니다.
- 저장소 파일은 바꾸지 않았습니다. 끝에 `git status --short`가 비어 있고 HEAD도 그대로입니다. 만든 것은 `S` 아래의 임시 파일과 check의 결과물뿐입니다.

- 다시 읽기:

  ```
  ls -la branches/080-feature-finish-roadmap/ && git status --short | head -20 && git rev-parse HEAD && git log --oneline -12 && wc -l branches/080-feature-finish-roadmap/*.md
  (Read 도구) W/branches/080-feature-finish-roadmap/DESIGN.md, W/branches/080-feature-finish-roadmap/IMPLEMENTATION.md
  grep -n '^## ISSUE' branches/080-feature-finish-roadmap/ISSUES.md && echo ---- && awk '/^## ISSUE-039/{p=1} p' branches/080-feature-finish-roadmap/ISSUES.md
  cat branches/080-feature-finish-roadmap/FIXES.md
  git diff --stat ecfd42618ee1207e775229ba3a5425d79f461ab3...4a3d05bf0538dba83dbdc2d33acf8a2903d711d1 && git diff ecfd42618ee1207e775229ba3a5425d79f461ab3...4a3d05bf0538dba83dbdc2d33acf8a2903d711d1 | wc -l
  #→ 12파일 +453 −38, 744줄
  git diff ecfd42618ee1207e775229ba3a5425d79f461ab3...4a3d05bf0538dba83dbdc2d33acf8a2903d711d1 > S/r5-diff.txt; sed -n '1,330p' S/r5-diff.txt
  sed -n '330,760p' S/r5-diff.txt
  sed -n '14,75p' S/r5-diff.txt
  sed -n '75,140p' S/r5-diff.txt; echo; echo ======; sed -n '140,330p' S/r5-diff.txt | cut -c1-600
  #→ 다 읽음
  git diff --stat 4a3d05bf0538dba83dbdc2d33acf8a2903d711d1 HEAD && git status --short && awk '/실행·검증 명령/{p=1} p' .workflow/PROJECT_CONTEXT.md | head -60 && cat package.json && head -20 CHANGELOG.md
  #→ HEAD는 FIXES.md·ISSUES.md만 다름
  sed -n '1040,1215p' src/gallery/gallery.ts
  sed -n '2820,3060p' src/gallery/gallery.ts
  grep -n "focusLost\|keepTagFocus\|function reveal\|function focusTile\|inSight(\|placeIn(\|takesFocus\|TILE_FOCUS\|focusTarget(\|rememberFocus()\|applyFilter()\|function undoTagEdit\|function undoLast\|function refreshTags\|function showChangedTags\|tagsPending\|reloadPending\|function scheduleReload\|function reload\b\|function reload(\|putInPlaceOf\|document.activeElement" src/gallery/gallery.ts
  cat src/gallery/inline-edit.ts
  cat src/gallery/tag-editor.ts
  sed -n '4060,4290p' src/gallery/gallery.ts
  sed -n '1355,1500p' src/gallery/gallery.ts; echo ------------; sed -n '1925,2210p' src/gallery/gallery.ts
  sed -n '2290,2480p' src/gallery/gallery.ts; echo -----------; sed -n '2700,2760p' src/gallery/gallery.ts; echo ------; sed -n '3640,3830p' src/gallery/gallery.ts
  cat playwright.config.ts && sed -n '1,140p' tests/e2e/fixtures.ts
  ls -la S/rv4 S/rv4/e2e 2>/dev/null | head -60; ls S/ext-main S/ext-now S/e2e 2>/dev/null | head -60
  cd S/rv4/e2e && ls -la && cat base.ts && cat package.json playwright.config.ts && ls -la out && sed -n '1,120p' x-scroll.spec.ts
  sed -n '1,60p' tests/e2e/undo.spec.ts && sed -n '215,350p' tests/e2e/undo.spec.ts
  sed -n '1,240p' tests/e2e/edit-flow.spec.ts
  grep -n "beforeToast\|status.addEventListener" src/gallery/gallery.ts && grep -n "status.addEventListener('focusin'" -A 14 src/gallery/gallery.ts; grep -n "WHEEL_SIZE" src/gallery/*.ts; cat src/gallery/rail.ts | head -80
  grep -n "function tagTileOf\|function cloudTabStop\|function shownTagTiles\|function filterTags" -A 28 src/gallery/gallery.ts | sed -n '1,150p'
  sed -n '4290,4560p' src/gallery/gallery.ts
  grep -n "포커스" docs/DECISIONS.md | cut -c1-420 | sed -n '1,80p'
  grep -n "포커스\|편집기" docs/HANDOFF.md .workflow/PROJECT_CONTEXT.md README.md CHANGELOG.md docs/ROADMAP.md | cut -c1-500
  grep -n "<header\|</header\|<main\|</main\|<aside\|</aside\|id=\"\|<dialog\|tabindex" src/gallery/index.html | cut -c1-200 | sed -n '1,170p'
  grep -n "showStatus(.*\(way\|keepRestore\|keepMoveBack\|undo\.\|restore\|action\)" src/gallery/gallery.ts; grep -n "undo.keep(\|keepRestore(\|keepMoveBack(\|keepTagsBack(\|keepNameBack(" src/gallery/gallery.ts; cat src/gallery/undo.ts | head -120
  grep -n "searchClear\|searchBox" src/gallery/gallery.ts | head -20; grep -n "tabIndex\|tabindex" src/gallery/*.ts src/gallery/index.html | head -30; sed -n '1,140p' src/gallery/folder-windows.ts
  tail -3 S/rv5/check.log | cut -c1-200; cd S/rv4/e2e && cat zz-leave.spec.ts zz-far.spec.ts zz-blank.spec.ts | head -150
  cat src/gallery/dock.ts | sed -n '1,330p'
  sed -n '330,560p' src/gallery/dock.ts
  sed -n '4560,4720p' src/gallery/gallery.ts; tail -2 S/rv5/check.log | cut -c1-160
  sed -n '3060,3240p' src/gallery/gallery.ts
  S=S/rv5; git merge-base main 4a3d05bf0538dba83dbdc2d33acf8a2903d711d1; git rev-parse main; git diff --name-status main...4a3d05bf0538dba83dbdc2d33acf8a2903d711d1 | awk '{print $1"\t"$2}' | sort -k2 > $S/names.txt; sed -n '/^## 변경 표/,/^## 설계와/p' branches/080-feature-finish-roadmap/IMPLEMENTATION.md | grep '^| `' | awk -F'|' '{gsub(/[` ]/,"",$2); gsub(/ /,"",$3); s=($3=="생성")?"A":($3=="수정")?"M":($3=="삭제")?"D":$3; print s"\t"$2}' | sort -k2 > $S/table.txt; wc -l $S/names.txt $S/table.txt; diff $S/names.txt $S/table.txt && echo "table matches name-status"; git log --format='%h %an %s%n%b' ecfd42618ee1207e775229ba3a5425d79f461ab3..HEAD; git diff --stat ecfd42618ee1207e775229ba3a5425d79f461ab3...4a3d05bf0538dba83dbdc2d33acf8a2903d711d1 -- src package.json src/manifest.json
  #→ merge-base = main = 0c8d716, 97줄 = 97줄 같음, 커밋 메시지는 [feature] 080 …이고 서명 없음
  sed -n '755,800p' docs/DECISIONS.md; sed -n '130,160p' docs/DECISIONS.md; sed -n '296,306p' docs/DECISIONS.md
  grep -n "function holdPage" -B 3 -A 40 src/gallery/gallery.ts; grep -n "function orderResults" -A 30 src/gallery/gallery.ts; grep -rn "content-visibility\|contain-intrinsic\|overflow-anchor" src/gallery/styles | head
  sed -n '66,92p;128,136p' branches/080-feature-finish-roadmap/DESIGN.md; echo ------; awk '/^## ISSUE-039/{p=1} p' branches/080-feature-finish-roadmap/ISSUES.md; echo -----; awk '/^## ISSUE-039/{p=1} p' branches/080-feature-finish-roadmap/FIXES.md
  sed -n '2905,2985p' src/gallery/gallery.ts; echo -----; sed -n '4080,4135p' src/gallery/gallery.ts; echo -----; sed -n '2440,2500p' src/gallery/gallery.ts; echo ----; sed -n '4630,4650p' src/gallery/gallery.ts
  sed -n '1040,1182p' src/gallery/gallery.ts; echo ------; sed -n '2860,2904p' src/gallery/gallery.ts; echo -----; sed -n '2985,3060p' src/gallery/gallery.ts
  git diff ecfd42618ee1207e775229ba3a5425d79f461ab3...4a3d05bf0538dba83dbdc2d33acf8a2903d711d1 -- src | cat; cat src/gallery/inline-edit.ts | sed -n '1,95p'
  grep -n "focusableTiles(\|focusTarget(\|focusTile(\|placeIn(\|inSight(\|barBottom()\|function barBottom" src/gallery/*.ts; grep -n "function barBottom" -B 4 -A 8 src/gallery/gallery.ts; grep -n "focusLost" src/gallery/gallery.ts; grep -n "position: sticky\|position: fixed" src/gallery/styles/*.css
  grep -n "async function deleteItem\|async function deleteFolder\|function askDelete\|confirmDelete\|chrome.bookmarks.remove\|async function moveTo\|chrome.bookmarks.move(" src/gallery/gallery.ts; sed -n '3835,4010p' src/gallery/gallery.ts
  sed -n '1,60p' CHANGELOG.md; echo; echo "== DECISIONS"; git diff ecfd42618ee1207e775229ba3a5425d79f461ab3...4a3d05bf0538dba83dbdc2d33acf8a2903d711d1 -- docs CHANGELOG.md branches/080-feature-finish-roadmap/IMPLEMENTATION.md branches/080-feature-finish-roadmap/DESIGN.md | cat; sed -n '766,770p;783p' docs/DECISIONS.md
  sed -n '1,64p' branches/080-feature-finish-roadmap/DESIGN.md
  grep -n "tabindex" src/gallery/index.html | cut -c1-220; grep -n "tabIndex\s*=\|setAttribute('tabindex'" src/gallery/*.ts | cut -c1-200; grep -n "overflow\(-y\|-x\)\?: \(auto\|scroll\)" src/gallery/styles/*.css | cut -c1-160
  sed -n '1405,1500p' src/gallery/gallery.ts; grep -n "wheel" src/gallery/rail.ts | head -40
  awk '/^## R별 검증/{p=1} p' branches/080-feature-finish-roadmap/DESIGN.md | cut -c1-900; grep -n "^## " branches/080-feature-finish-roadmap/DESIGN.md
  grep -n "focusBeforeToast\|function showStatus" src/gallery/gallery.ts; sed -n '2392,2440p' src/gallery/gallery.ts; sed -n '895,912p' tests/e2e/home.spec.ts; grep -n "^test(" tests/e2e/home.spec.ts | awk -F: '$1<=905' | tail -1 | cut -c1-200; sed -n '371,421p' tests/e2e/undo.spec.ts
  D=branches/080-feature-finish-roadmap/DESIGN.md; grep -n "단추를 누르기 전의 자리\|포커스가 있던 다른 단추가 없어지면\|검색은 맞지 않는 타일을\|열 수 없는 북마크(북마클릿)의 타일은\|타일 위의 편집기(이름\|조금도 보이지 않았으면\|한 북마크의 태그 편집을 되돌린\|그 밖의 것(지우기" $D | cut -c1-90; grep -n "그 전에 있던 자리로 간다\|타일의 포커스:" docs/DECISIONS.md | cut -c1-90; grep -n "if (left) setTimeout\|const nowhere\|function focusBeforeToast\|focusLost() && beforeToast\|beforeToast = from\|const again =$\|focused.turn !== undefined\|button.hidden = all.length <= WHEEL_SIZE\|showChangedTags();\|if (again && !again.hidden) focusTile(again, seen)\|const seen = \|index = list ? placeIn\|focusTile(target, seen)\|function placeIn\|function inSight\|function focusTile" src/gallery/gallery.ts; grep -n "relatedTarget" src/gallery/inline-edit.ts src/gallery/tag-editor.ts src/gallery/gallery.ts; grep -n "검색 결과에서 빠지면\|누름이 사라지지" CHANGELOG.md; git status --short; git rev-parse HEAD
  ```
- diff:

  명령은 위의 '다시 읽기'에 함께 있다. 결과: 이전 대상과의 diff는 12개 파일 +453 −38. HEAD는 대상 커밋과 FIXES.md·ISSUES.md만 다름. merge-base는 main(0c8d716)과 같음. IMPLEMENTATION.md 변경 표 97줄이 name-status 97줄과 같음. 커밋 메시지 규칙 맞음.
- 빌드·시험:

  ```
  ps -axo pid,etime,command | grep -iE "playwright|vitest|Chromium.app|esbuild" | grep -v grep | cut -c1-170 | head; uptime; cd W && git worktree list && ls S | head -80
  #→ 다른 시험이 돌지 않음
  mkdir -p S/rv5 && cd W && ( date; time npm run check ) > S/rv5/check.log 2>&1; echo "exit $?" >> S/rv5/check.log   (배경)
  #→ exit 0. 단위 44파일 590개, built dist/, 브라우저 342 passed (9.8m), 9:51.53
  sleep 75; tail -3 S/rv5/check.log | cut -c1-200
  sleep 45; tail -12 S/rv5/check.log | cut -c1-200; grep -n "Test Files\|Tests \|flaky\|skipped\|built\|failed\|✘" S/rv5/check.log
  S=S; sed -n '1,100p' $S/rv5/check.log | cut -c1-200
  S=S; grep -E "tests/e2e/(storage|backup|undo|keyboard|find-sort|welcome|web-previews|high-contrast|forced|tag-view|tags|top-bar|cards|folder-window|contrast|theme|drag|redraw|window-dock)[a-z-]*\.spec" $S/rv5/check.log | sed -E 's/^ +✓ +//; s/ \([0-9.]+m?s\)$//' | cut -c1-210 | grep -E "storage\.spec|backup\.spec|undo\.spec|open|모두 열기|이어 보기|composed|composing|조합|update|version|pin|toolbar|preview|permission|no bookmarks|empty|contrast|forced|high|elsewhere|undo|undone|keys|toast|space|card height|height|:has|dragg|focus ring|ring" | head -120
  git diff --stat main...4a3d05bf0538dba83dbdc2d33acf8a2903d711d1 -- package.json package-lock.json src/manifest.json tsconfig.json scripts .github | cat; git diff main...4a3d05bf0538dba83dbdc2d33acf8a2903d711d1 -- package.json package-lock.json src/manifest.json | cat; ls -la dist/gallery/theme-boot.js; grep -n "제한적 사용\|Limited Use\|시행일\|Effective" docs/PRIVACY.md | cut -c1-260; grep -n "이어 보기\|업데이트\|version" docs/PRIVACY.md | cut -c1-220; grep -c "\[x\].*(080)" docs/ROADMAP.md; grep -n "\[ \]" docs/ROADMAP.md | cut -c1-200
  #→ manifest의 제안 키만 다름, theme-boot.js 3678바이트, ROADMAP의 (080) 17줄
  ls tests/unit | tr '\n' ' '; echo; npx vitest run --reporter=verbose tests/unit/storage-space.test.ts tests/unit/undo.test.ts tests/unit/shortcuts.test.ts tests/unit/youtube.test.ts tests/unit/background.test.ts tests/unit/manifest.test.ts tests/unit/contrast.test.ts tests/unit/release.test.ts tests/unit/bookmarks.test.ts tests/unit/move-picker.test.ts 2>&1 | grep -v "ExperimentalWarning\|trace-warnings" | sed -E 's/ [0-9]+ms$//' | cut -c1-230 | grep "✓\|✗\|×\|Test Files\|Tests " | head -150
  #→ 10파일 126개 통과
  grep -o "[^.]*제한적 사용[^.]*\." docs/PRIVACY.md | cut -c1-300; grep -o "[^.]*Limited Use[^.]*\." docs/PRIVACY.md | cut -c1-300; git log -1 --format='%ad %h %s' --date=short -S'Limited Use' main..4a3d05bf0538dba83dbdc2d33acf8a2903d711d1 -- docs/PRIVACY.md; echo "-- :has in source:"; grep -rn ":has(" src --include=*.css --include=*.ts | cut -c1-160; echo "-- backup/storage format:"; git diff --stat main...4a3d05bf0538dba83dbdc2d33acf8a2903d711d1 -- src/storage src/gallery/backup.ts src/gallery/backup-file.ts src/background | cat; grep -n "minimum_chrome_version\|\"permissions\"\|optional_host" -A 2 src/manifest.json; grep -rn "version: [0-9]\|VERSION = " src --include=*.ts | cut -c1-140; S=S; grep -E "high-contrast|forced|고대비|contrast|3:1|4\.5:1|card heights|same height|height|:has" $S/rv5/check.log | sed -E 's/^ +✓ +//' | cut -c1-230 | head -20
  #→ 방침 문장 확인. --include는 zsh가 막아 다음 명령으로 다시 함
  echo "-- :has in source:"; grep -rn ':has(' src --include='*.css' --include='*.ts' | cut -c1-160; echo "-- theme-boot in tests:"; grep -rn "theme-boot" tests --include='*.ts' | cut -c1-200; echo "-- formats:"; grep -rnE "version: [0-9]|_VERSION|BACKUP_" src --include='*.ts' | cut -c1-150 | head; git diff main...4a3d05bf0538dba83dbdc2d33acf8a2903d711d1 --name-only -- src | tr '\n' ' '; echo; echo "-- picture ring / forced colors / two bars / card height tests:"; grep -nE "\(080\)|\(018\)|forced" S/rv5/check.log | sed -E 's/^([0-9]+): +✓ +/\1: /' | cut -c1-240 | grep -vE "undo\.spec|storage-space|find-sort" | head -40; grep -n "minimum\|\"key\"" src/manifest.json
  grep -rn "forcedColors\|forced-colors" tests/e2e/*.ts | cut -c1-180 | head -12; grep -rn "2.*bookmark bars\|이 기기에만\|syncing" tests/e2e/*.ts tests/unit/*.ts | cut -c1-170 | head -12; grep -rn "ytpl:\|og:" tests/unit/*.ts | cut -c1-150 | head -8; sed -n '405,440p' tests/e2e/folders.spec.ts
  grep -n "툴바\|toolbar\|pin" tests/e2e/welcome.spec.ts | cut -c1-170 | head -8; grep -n "^test(\|^  test(" tests/e2e/welcome.spec.ts | cut -c1-170; sed -n '918,950p' tests/e2e/home.spec.ts | cut -c1-200; grep -n "(080)" tests/unit/playlist-thumbnails.test.ts tests/unit/web-previews.test.ts tests/unit/update-note.test.ts tests/unit/background.test.ts tests/unit/release.test.ts | cut -c1-200; sed -n '88,104p' tests/unit/release.test.ts; grep -n "card-height\|min-height\|018" src/gallery/styles/tiles.css src/gallery/styles/folder-window.css | head; grep -n "018" docs/DECISIONS.md | tail -3 | cut -c1-260; grep -n "data-dragging\|drag-hint\|dragging" src/gallery/styles/home.css | head -5
  ```
  GitHub의 리눅스 확인(실행 51012290456, 같은 코드의 커밋 6f698c2) → 성공. 단위 590개, 브라우저 342개 통과.
- 경계 값:

  SAME은 기대와 같음, DIFF는 다름이다.

  ```
  mkdir -p S/rv5/e2e && cd S/rv5/e2e && ln -sfn W/node_modules node_modules && cp ../../rv4/e2e/base.ts base.ts && echo '{ "private": true, "type": "module" }' > package.json && cat > playwright.config.ts <<'EOF' (본문 생략); cat > a-toast.spec.ts <<'EOF' (본문 생략); ls; tail -1 ../check.log | cut -c1-160
  cd S/rv5/e2e && cat >> base.ts <<'EOF' (본문 생략); cat > b-leave.spec.ts <<'EOF' (본문 생략); tail -1 ../check.log | cut -c1-160
  cd S/rv5/e2e && cat > c-scroll.spec.ts <<'EOF' (본문 생략); tail -1 ../check.log | cut -c1-160
  cd S/rv5/e2e && cat > d-bookmarklet.spec.ts <<'EOF' (본문 생략); tail -1 ../check.log | cut -c1-160
  cd S/rv5/e2e && cat > e-tags.spec.ts <<'EOF' (본문 생략); cat > f-tagname.spec.ts <<'EOF' (본문 생략); tail -1 ../check.log | cut -c1-160
  cd S/rv5/e2e && cat > g-others.spec.ts <<'EOF' (본문 생략); cat > h-misc.spec.ts <<'EOF' (본문 생략); tail -1 ../check.log | cut -c1-160
  cd S/rv5/e2e && cat > i-window.spec.ts <<'EOF' (본문 생략); cat > j-tabs.spec.ts <<'EOF' (본문 생략); tail -2 ../check.log | cut -c1-160
  S=S; R=W; cp -R $R/dist $S/rv5/ext-new; diff -rq $S/rv5/ext-new $S/rv4/ext-new; diff $S/rv4/ext-new/gallery/gallery.js $S/rv5/ext-new/gallery/gallery.js | head -150; cd $R && git status --short
  #→ gallery.js와 quick-add.js(맵 포함)만 다르고, gallery.js의 차이는 이번 소스 diff와 같음
  S=S; cd $S/rv5/e2e && EXT=$S/rv5/ext-new npx playwright test a-toast 2>&1 | tee $S/rv5/a-toast.new.log | grep -v "^$" | cut -c1-220; echo; echo "== before (ecfd426)"; EXT=$S/rv4/ext-new npx playwright test a-toast 2>&1 | tee $S/rv5/a-toast.old.log | grep -v "^$" | cut -c1-220
  #→ 새 것 SAME 4 DIFF 3, 이전 SAME 7 DIFF 0
  S=S; cd $S/rv5/e2e && cat > a2-toast.spec.ts <<'EOF' (본문 생략); EXT=$S/rv5/ext-new npx playwright test a2-toast 2>&1 | tee $S/rv5/a2.new.log | grep -v "^$" | cut -c1-260
  #→ SAME 11 DIFF 9(문제 1)
  S=S; cd $S/rv5/e2e && EXT=$S/rv4/ext-new npx playwright test a2-toast 2>&1 | tee $S/rv5/a2.old.log | grep -v "^$" | cut -c1-260
  #→ SAME 18 DIFF 2(태그 이름 알림. 새 것에서는 맞음)
  S=S; R=W; ls -la $S/ext-main $S/ext-main/gallery | head -40; cd $R && for f in "function rememberFocus" "function keepRestore" "beforeToast" "UndoKeeper" "readBookmarkTree"; do printf "%s: " "$f"; grep -c "$f" $S/ext-main/gallery/gallery.js; done; node -e '(본문 생략: 소스맵의 소스를 git show main:경로와 견줌)' $S/ext-main/gallery/gallery.js.map
  #→ sources equal to main: 51 different: []
  S=S; cd $S/rv5/e2e && sed -i '' "s/for (const \[toast, make_\] of \[\['delete', removed\], \['move', () => moved(width)\]\] as \[string, () => Promise<void>\]\[\]) {/for (const [toast, make_] of ([['delete', removed], ['move', () => moved(width)]] as [string, () => Promise<void>][]).filter(([name]) => name === 'delete' || width > 1000 || !process.env.MAIN)) {/" a2-toast.spec.ts && grep -n "process.env.MAIN" a2-toast.spec.ts && MAIN=1 EXT=$S/ext-main npx playwright test a2-toast 2>&1 | tee $S/rv5/a2.main.log | grep -v "^$" | grep -v "0ms\b.*SAME" | cut -c1-240
  #→ SAME 15 DIFF 2(태그 이름 알림)
  S=S; cd $S/rv5/e2e && EXT=$S/rv5/ext-new npx playwright test b-leave 2>&1 | tee $S/rv5/b.new.log | grep "DIFF\|SEEN\|later\|still open\|passed\|failed\|✓\|✘\|Error" | cut -c1-240; grep -c "^SAME" $S/rv5/b.new.log
  #→ SAME 96 DIFF 14(표기)
  S=S; cd $S/rv5/e2e && EXT=$S/rv4/ext-new npx playwright test b-leave 2>&1 | tee $S/rv5/b.old.log | grep "passed\|failed\|✓\|✘\|Error"; grep "^SAME\|^DIFF\|^SEEN" $S/rv5/b.new.log > $S/rv5/b.new.txt; grep "^SAME\|^DIFF\|^SEEN" $S/rv5/b.old.log > $S/rv5/b.old.txt; echo "== only in the old build:"; diff $S/rv5/b.new.txt $S/rv5/b.old.txt | grep "^>" | cut -c1-170
  #→ SAME 48 DIFF 62(ISSUE-045의 증상)
  S=S; cd $S/rv5/e2e && EXT=$S/rv5/ext-new npx playwright test c-scroll 2>&1 | tee $S/rv5/c.new.log | grep -v "^$" | cut -c1-230
  #→ SAME 110 DIFF 5(4절)
  S=S; cd $S/rv5/e2e && cat > c5-edge.spec.ts <<'EOF' (본문 생략); EXT=$S/rv5/ext-new npx playwright test c5-edge 2>&1 | tee $S/rv5/c5.new.log | grep -v "^$" | cut -c1-420
  S=S; cd $S/rv5/e2e && cat > c6-stay.spec.ts <<'EOF' (본문 생략); for V in rv5 rv4; do echo "== $V"; EXT=$S/$V/ext-new npx playwright test c6-stay 2>&1 | grep -v "^$" | cut -c1-330; done
  #→ 새 것은 보던 타일이 제자리, 이전은 2,500px 넘게 튐
  S=S; cd $S/rv5/e2e && EXT=$S/rv5/ext-new npx playwright test d-bookmarklet 2>&1 | tee $S/rv5/d.new.log | grep -v "^$" | cut -c1-230
  #→ SAME 55 DIFF 5(문제 4)
  S=S; cd $S/rv5/e2e && cat d-bookmarklet.spec.ts | sed -n '1,170p'; cat base.ts | sed -n '1,60p'; grep -n "export" base.ts
  S=S; cd $S/rv5/e2e && EXT=$S/rv4/ext-new npx playwright test d-bookmarklet 2>&1 | tee $S/rv5/d.old.log | grep "passed\|failed\|✓\|✘\|Error" ; grep "^SAME\|^DIFF\|^SEEN" $S/rv5/d.new.log > $S/rv5/d.new.txt; grep "^SAME\|^DIFF\|^SEEN" $S/rv5/d.old.log > $S/rv5/d.old.txt; echo "== new → old, lines that differ:"; diff $S/rv5/d.new.txt $S/rv5/d.old.txt | grep "^>" | cut -c1-170; echo "== DIFF in both:"; comm -12 <(sort $S/rv5/d.new.txt) <(sort $S/rv5/d.old.txt) | grep "^DIFF" | cut -c1-170
  #→ 이전 SAME 16 DIFF 44
  S=S; cd $S/rv5/e2e && EXT=$S/rv5/ext-new npx playwright test e-tags f-tagname 2>&1 | tee $S/rv5/ef.new.log | grep -v "^$" | cut -c1-260
  #→ SAME 99 DIFF 4(문제 2)
  S=S; cd $S/rv5/e2e && EXT=$S/rv5/ext-new npx playwright test g-others h-misc 2>&1 | tee $S/rv5/gh.new.log | grep -v "^$" | cut -c1-260
  #→ SAME 92 DIFF 1(끌기)
  S=S; cd $S/rv5/e2e && EXT=$S/rv5/ext-new npx playwright test i-window j-tabs 2>&1 | tee $S/rv5/ij.new.log | grep -v "^$" | cut -c1-260
  #→ SAME 34 DIFF 14(끌기 12, 창 머리 2)
  S=S; cd $S/rv5/e2e && sed -n '1,110p' i-window.spec.ts; echo; echo =======; sed -n '86,200p' h-misc.spec.ts; echo ======; sed -n '1,60p' b-leave.spec.ts; sed -n '85,145p' base.ts
  S=S; cd $S/rv5/e2e && cat > k-press.spec.ts <<'EOF' (본문 생략); for V in rv5 rv4; do echo "== $V"; EXT=$S/$V/ext-new npx playwright test k-press 2>&1 | tee $S/rv5/k.$V.log | grep -v "^$\|^SAME" | cut -c1-230; grep -c "^SAME" $S/rv5/k.$V.log; done
  #→ 새 것 SAME 63 DIFF 21(끌기 15, 누른 점 6), 이전 SAME 24 DIFF 60
  date && git rev-parse HEAD && git status --short && git log --oneline -3 && git diff --stat 4a3d05bf0538dba83dbdc2d33acf8a2903d711d1 HEAD; S=S; ls -la $S/rv5 | head -40; diff -rq $S/rv5/ext-new dist && echo "dist is still the build I copied"; ps -axo pid,etime,command | grep -iE "playwright|vitest|esbuild|chrome-for-testing|Chromium" | grep -v grep | cut -c1-150 | head; uptime
  #→ 멈췄다 이어 한 뒤에도 HEAD·작업 트리·빌드 그대로
  S=S; for V in rv5 rv4; do echo "== $V"; grep -v "^$\|^SAME" $S/rv5/k.$V.log | cut -c1-200; grep -c "^SAME" $S/rv5/k.$V.log; done
  ps -Ao pid,pcpu,etime,comm -r | head -12 | cut -c1-140; uptime
  S=S; cd $S/rv5/e2e && cat a-toast.spec.ts | sed -n '1,60p'; cat > a4-toast.spec.ts <<'EOF' (본문 생략); for V in "rv5/ext-new" "rv4/ext-new" "ext-main"; do echo "== $V"; EXT=$S/$V npx playwright test a4-toast 2>&1 | tee $S/rv5/a4.$(echo $V | tr / -).log | grep -v "^$" | cut -c1-200; done
  #→ 새 것 SAME 4 DIFF 7(문제 1), 이전 SAME 11 DIFF 0, main SAME 9 DIFF 2(검색칸에서 누름)
  S=S; cd $S/rv5/e2e && EXT=$S/rv4/ext-new npx playwright test e-tags -g "e1 1000" 2>&1 | tee $S/rv5/e1.old.log | grep -v "^$" | cut -c1-200; EXT=$S/rv4/ext-new npx playwright test h-misc -g "h3" 2>&1 | tee $S/rv5/h3.old.log | grep -v "^$" | cut -c1-200; EXT=$S/rv4/ext-new npx playwright test j-tabs -g "j2" 2>&1 | tee $S/rv5/j2.old.log | grep -v "^$" | cut -c1-200
  #→ ‹ ›는 이전도 첫 태그. 마지막 타일의 Tab도 같음
  S=S; cd $S/rv5/e2e && sed -e "s/^          await start();/          if (process.env.ONLY \&\& !new RegExp(process.env.ONLY).test(target)) continue;\n          await start();/" i-window.spec.ts > i2-window.spec.ts && grep -n "process.env.ONLY" i2-window.spec.ts && ONLY='own header|close|크게|other’s list' EXT=$S/rv4/ext-new npx playwright test i2-window 2>&1 | tee $S/rv5/i2.old.log | grep -v "^$" | cut -c1-200; rm i2-window.spec.ts.bak 2>/dev/null; true
  #→ 창 머리는 이전도 편집기가 열린 채 남음
  S=S; cd $S/rv5/e2e && cat > m-more.spec.ts <<'EOF' (본문 생략); for V in rv5 rv4; do echo "== $V"; EXT=$S/$V/ext-new npx playwright test m-more 2>&1 | tee $S/rv5/m.$V.log | grep -v "^$" | cut -c1-230; done
  #→ 두 빌드 모두 4개 중 2개가 내 시험의 잘못으로 멈춤. 나머지는 새 것 SAME 12 DIFF 0, 이전 SAME 6 DIFF 6
  S=S; cd $S/rv5/e2e && cat > n-folder.spec.ts <<'EOF' (본문 생략); echo "== rv5"; EXT=$S/rv5/ext-new npx playwright test n-folder 2>&1 | tee $S/rv5/n.rv5.log | grep -v "^$" | cut -c1-330
  #→ 폴더는 한 번 누르면 고르기만 함. J를 키로 지움: 1000·1440 모두 옆 타일
  S=S; cd $S/rv5/e2e && cat > p-inside.spec.ts <<'EOF' (본문 생략); EXT=$S/rv5/ext-new npx playwright test p-inside 2>&1 | tee $S/rv5/p.rv5.log | grep -v "^$" | cut -c1-230; echo "== the empty part of a window, before the fix"; ONLY='own list|the page, blank' EXT=$S/rv4/ext-new npx playwright test i2-window -g "i1 1000" 2>&1 | tee $S/rv5/i3.old.log | grep -v "^$" | cut -c1-200
  #→ p SAME 6. 이전 빌드는 이름을 고치고 자기 창의 빈 곳을 누르면 창으로 감
  S=S; R=W; cd $S/rv5/e2e && grep -n "^import\|from '\./" $R/tests/e2e/edit-flow.spec.ts $R/tests/e2e/undo.spec.ts; for f in edit-flow undo; do sed -e "s#from './fixtures'#from './base'#" $R/tests/e2e/$f.spec.ts > repo-$f.spec.ts; done; grep -n "from '" repo-edit-flow.spec.ts repo-undo.spec.ts; grep -n "^test(\|^  test(" repo-edit-flow.spec.ts repo-undo.spec.ts | cut -c1-200
  S=S; R=W; cd $S/rv5/e2e && sed -i '' -e "s#^import { chooseShow, expect, passSaveDelay, redrawnSince, test } from './base';#import { chooseShow, expect, passSaveDelay, redrawnSince } from '$R/tests/e2e/fixtures'; import { test } from './base';#" repo-edit-flow.spec.ts && for V in rv4 rv5; do echo "== $V"; EXT=$S/$V/ext-new npx playwright test repo-edit-flow repo-undo -g "an editor on a tile left by a press|focus on a button of a bookmarklet|the page stays where it was scrolled|a tile the search finds no more" 2>&1 | tee $S/rv5/repo.$V.log | grep "✓\|✘\|passed\|failed\|Error:\|Expected\|Received\|^    >" | cut -c1-220; done
  #→ 이전 3 failed 1 passed, 새 것 4 passed
  S=S; cd $S/rv5/e2e && cat > q-dock.spec.ts <<'EOF' (본문 생략); EXT=$S/rv5/ext-new npx playwright test q-dock 2>&1 | tee $S/rv5/q.rv5.log | grep -v "^$" | cut -c1-230
  #→ SAME 23 DIFF 0
  S=S; cd $S/rv5/e2e && sed -n '1,54p' e-tags.spec.ts
  S=S; cd $S/rv5/e2e && cat > s-shift.spec.ts <<'EOF' (본문 생략); for V in "rv5/ext-new" "rv4/ext-new" "ext-main"; do echo "== $V"; EXT=$S/$V npx playwright test s-shift 2>&1 | tee $S/rv5/s.$(echo $V | tr / -).log | grep -v "^$" | cut -c1-200; done
  #→ 새 것 SAME 1 DIFF 2(문제 3), 이전·main DIFF 3
  S=S; cd $S/rv5/e2e && cat > t-order.spec.ts <<'EOF' (본문 생략); for V in rv5 rv4; do echo "== $V"; EXT=$S/$V/ext-new npx playwright test t-order 2>&1 | grep -v "^$" | cut -c1-240; done
  #→ 새 것 body(F2가 듣지 않음), 이전 타일 A(F2로 편집기가 열림)
  S=S; cd $S/rv5/e2e && cat > u-twice.spec.ts <<'EOF' (본문 생략); for V in "rv5/ext-new" "rv4/ext-new" "ext-main"; do echo "== $V"; EXT=$S/$V npx playwright test u-twice 2>&1 | tee $S/rv5/u.$(echo $V | tr / -).log | grep -v "^$" | cut -c1-220; done
  #→ 새 것·이전 SAME 4, main은 이름을 바꿔 빠질 때 body
  S=S; cd $S/rv5/e2e && EXT=$S/ext-main npx playwright test j-tabs m-more -g "j2|m1 " 2>&1 | tee $S/rv5/jm.main.log | grep -v "^$" | cut -c1-200
  #→ 마지막 타일의 Tab과 끌기는 main도 같음
  S=S; cd $S/rv5/e2e && cat > v-bookmarklet.spec.ts <<'EOF' (본문 생략); for V in "rv5/ext-new" "ext-main"; do echo "== $V"; EXT=$S/$V npx playwright test v-bookmarklet 2>&1 | tee $S/rv5/v.$(echo $V | tr / -).log | grep -v "^$" | cut -c1-220; done; cd W && git status --short && git rev-parse HEAD
  #→ 북마클릿 두 경우는 새 것·main 모두 body. 보통 북마크는 새 것에서 맞음. 작업 트리 깨끗, HEAD 6f698c2
  S=S/rv5; for f in a-toast.new a-toast.old a2.new a2.old a2.main b.new b.old c.new d.new d.old ef.new gh.new ij.new e1.old h3.old j2.old i2.old i3.old k.rv5 k.rv4 a4.rv5-ext-new a4.rv4-ext-new a4.ext-main m.rv5 m.rv4 n.rv5 p.rv5 q.rv5 s.rv5-ext-new s.rv4-ext-new s.ext-main u.rv5-ext-new u.rv4-ext-new u.ext-main jm.main; do printf "%-18s SAME %3d DIFF %3d SEEN %3d\n" $f $(grep -c "^SAME" $S/$f.log) $(grep -c "^DIFF" $S/$f.log) $(grep -c "^SEEN" $S/$f.log); done; cd W && git status --short && git rev-parse HEAD && git diff --stat 4a3d05bf0538dba83dbdc2d33acf8a2903d711d1 HEAD | tail -3; ps -axo pid,command | grep -iE "playwright test|chrome-for-testing|ms-playwright" | grep -v grep | wc -l
  #→ 위의 SAME·DIFF 수, 남은 시험 브라우저 0
  python3 - <<'EOF' (본문 생략: 이 목록을 만들려고 내 실행 기록에서 명령만 뽑음)
  ```

  **알림** (`a-toast`, `a2`, `a4`)
  - 문제 1의 표에 있는 입력 → 그 타일 → `body` ✗
  - 누름 0·10ms → 그 타일 → 맞음
  - 태그 이름 바꾸기 알림: 태그 보기 → 그 태그, 전체 → 검색칸 → 맞음(이전 대상·main은 타일 B)
  - 검색칸에 있다가 누름 → 검색칸 → 맞음(main은 `body`)

  **편집기를 연 채 나가기** (`b-leave`, `h1`, `h2`, `h3`, `k`, `m6`, `m7`, `q1`~`q3`, `u1`, `s1`)
  - 이름(안 고침·새 이름·비움), 태그(안 고침·치다 맒·더함·뗌) × 검색칸·설정·보기·새 폴더·다른 타일·폴더 타일·태그 줄·Tab → 누른 곳 → 맞음
  - 검색칸을 누르고 `m1`을 침 → `m1` → 맞음
  - 빈 곳(타일 사이, 목록 끝, 머리, 독의 빈 곳) → 그 타일 → 맞음
  - 저장이 느리거나 실패할 때 → 검색칸 → 맞음
  - 다른 타일의 편집 단추 다섯, 독의 단추 다섯 → 연 것 안에 포커스 → 맞음
  - 중복의 '하나만 남기기'를 누르고 취소 → 그 단추 → 맞음
  - 폴더 타일을 두 번 누름 → 창이 열림 → 맞음
  - 태그 보기, 태그 고침, Shift+Tab → 폴더 단추 → 타일 ✗(문제 3)

  **폴더 창 둘** (`i1`, `k1`, `p1`)
  - 자기 창의 빈 곳 → 그 타일, 다른 창의 빈 곳 → 그 창, 다른 타일 → 그 타일, Tab → 다음 타일 → 맞음
  - "전에는 포커스가 창으로 갔다"도 이전 빌드에서 확인

  **스크롤** (`c1`~`c6`)
  - 화면 밖 → 그대로, 0.2px 이상 보임 → 스크롤, 독이 없는 창의 Escape → 단추가 보이게 스크롤 → 맞음

  **북마클릿** (`d1`~`d3`, `m3`, `n2`, `v1`)
  - 남은 것 넷 × ⌘Z·Escape·Enter·다른 곳의 태그·지우기 × 1000·1440 → 그 자리의 타일(없으면 ⌘Z는 검색칸, 나머지는 `body`) → 맞음
  - 이름을 여기서 바꿈, 빈 곳을 눌러 닫음 → `body`(문제 4)

  **태그와 되돌리기** (`e1`, `e2`, `f`, `g1`, `g2`)
  - 태그 줄, 태그 보기 스무 경우 남짓, 태그 이름·합치기·지우기, 이름·옮기기·새 폴더 → 설계대로 → 맞음
  - ‹ › → 검색칸 → 첫 태그 ✗(문제 2)

  **문제로 세지 않은 어긋남(내 시험의 탓)**
  - `b` 14건: 단추 글과 비운 이름의 표기를 잘못 적음
  - `c` 5건: 0.6px 이하의 셈 착오 2, Enter의 뜻을 잘못 앎 1, 스크롤 값만 바뀌고 보던 타일은 제자리 2(`c6`)
  - `gh` 1건, `i` 12건, `k` 15건: 누름이 끌기가 됨. 편집기 없이 끌어도 세 빌드 모두 `body`
  - `i` 2건: 창 머리를 누르면 편집기가 열린 채 남음. 이전 대상과 같음
  - `k` 6건: 두 창을 놓은 자리에서 누른 점이 어긋난 것으로 봄. 창 하나로 다시 하니 맞음(`p1`)
  - `m3`·`m4`: 내 시험이 중간에 멈춤. `n`·`u`로 다시 함
- 실행·검증 명령: 없음(볼 것에 들지 않음)
- 작업 밖 원인으로 막힌 확인:

  막힌 확인은 없습니다. main에서도 같아 문제로 쓰지 않은 것은 다음과 같습니다.
  - 이름을 **고친 채** 알림의 되돌리기를 누르면, 저장하며 알림이 먼저 사라져 되돌려지지 않습니다.
  - 1000px의 마지막 타일에서 Tab: 고치지 않았으면 그 타일로 돌아오고, 고쳤으면 `#search`로 갑니다. 요청도 설계도 정하지 않은 입력입니다.
  - 타일을 끌어 빈 곳에 놓으면 포커스가 사라집니다.

  다른 PC의 변경은 서비스 워커에서 저장소와 북마크를 바꿔 흉내 냈고, 실제 두 PC로는 보지 않았습니다.

리뷰가 돌려준 말을 옮겼다.

### 발행한 ISSUE

ISSUE-046~048(차단), ISSUE-049(권고).

## A 6차

대상 커밋: 8c7d483 (리뷰: 서브 에이전트. 다시 하는 리뷰: 이전 대상 4a3d05b, 볼 것 ISSUE-046~049와 R27)

아래의 문제 1·2는 '발행한 ISSUE'의 ISSUE-050·051이다. 명령의 긴 경로는 5차처럼 `W`(작업 트리)와 `S`(임시 폴더)로 줄여 적었다. 리뷰의 글:

- ISSUE-046~049는 모두 고쳐졌습니다.
- 046을 고치면서 새로 생긴 문제가 1건(차단) 있고, 권고가 1건 있습니다.
- R27은 문제 1 때문에 거짓입니다.

### R별 판정

볼 것에 든 R은 R27뿐이라 다른 R은 따로 판정하지 않았습니다.

**R27: 거짓**
- 어긋나는 것: `docs/DECISIONS.md:783`("화면 밖이었으면 스크롤하지 않는다 … 보던 곳이 튀지 않게")과 `CHANGELOG.md:53`("화면 밖의 타일이 바뀌어도 보던 곳이 튀지 않습니다")입니다. 문제 1의 입력에서는 튑니다. 다른 어긋남은 찾지 못했습니다.
- 맞는 것
  - `docs/ROADMAP.md`: 끝낸 항목은 `[x]`와 (080), 남은 `[ ]`는 모두 까닭이 있습니다.
  - HANDOFF·PROJECT_CONTEXT·README·STORE에 바뀐 동작과 어긋나는 말이 없습니다.
  - `IMPLEMENTATION.md` 변경 표는 `git diff --name-only main...대상`의 97개 파일과 같습니다.

### ISSUE별 확인

| ISSUE | 고쳐졌나 | 근거 |
| --- | --- | --- |
| 046 | 예 | 이름·태그·썸네일·폴더 설정 편집기를 연 채 되돌리기를 누르면(0·90·400ms, 1000·1440px) 고치던 타일로 갑니다. 이름을 고친 채 눌러도 되돌려집니다. 빠진 타일, 폴더 창, 독, 옮기기·중복·태그 알림도 설계대로입니다. 스크롤은 문제 1로 따로 적습니다. |
| 047 | 예 | `DESIGN.md:80`에 ‹ ›와 밀려난 태그가 들어갔고 동작과 맞습니다(1000·1440px). |
| 048 | 예 | 태그를 치거나 떼고 Shift+Tab을 누르면 다시 그려진 폴더 단추로 갑니다. 그 단추가 없어졌으면 연 태그로, 그것도 없으면 보이는 태그로 갑니다. |
| 049 | 예 | 코드는 그대로 두고 `DESIGN.md:87`에 적은 고침입니다. 적힌 경우를 모두 실행했고 문장과 맞습니다. |

### 실행한 확인

따로 적지 않으면 작업 트리 루트에서 실행했습니다. 스크립트 본문은 `(본문 생략)`으로 적었습니다. DESIGN·IMPLEMENTATION·ISSUES·FIXES, diff, `src/gallery/`의 `gallery.ts`·`inline-edit.ts`·`tag-editor.ts`·`dock.ts`·`thumbnail-editor.ts`는 Read 도구로도 읽었습니다. REVIEW.md는 근거로 쓰지 않았습니다. "실행·검증 명령" 절은 볼 것이 아니라 맞춰 보지 않았습니다. 저장소 파일은 고치지 않았습니다(빌드·시험 결과물만 다시 생김).

- 다시 읽기:

  ```
  grep -n '^## ISSUE' branches/080-feature-finish-roadmap/ISSUES.md
  grep -n "function inSight\|function placeIn\|function focusTile\|function reveal\|function focusableTiles\|function cloudTabStop\|function shownTagTiles\|function refreshTags\|function tagTileOf\|function filterTags\|TILE_FOCUS\|function putInPlaceOf\|function showTagsNow\|function showTagTexts\|function scheduleReload\|async function reload\|function holdPage\|RELOAD_MS\|function showColors" src/gallery/gallery.ts
  cat src/gallery/undo.ts && wc -l src/gallery/dock.ts src/gallery/thumbnail-editor.ts
  grep -n "실행·검증 명령" -A 40 .workflow/PROJECT_CONTEXT.md | head -80; ls -la S | head -50
  cat tests/e2e/fixtures.ts | head -420; ls tests/e2e tests/unit; grep -n "dock-editor\|id=\"status\"\|gallery-status" src/gallery/index.html
  sed -n 2690,2782p src/gallery/gallery.ts; grep -n "card--editing\b" -r src/gallery/styles | head -40
  cat tests/e2e/undo.spec.ts | sed -n 1,130p; sed -n 255,520p tests/e2e/undo.spec.ts
  sed -n 130,175p src/gallery/styles/tile-text.css; sed -n 1,130p src/gallery/folder-window.ts | head -150; grep -n "tabindex\|tabIndex" src/gallery/folder-window*.ts src/gallery/index.html | head -20
  sed -n 60,330p src/gallery/index.html
  cat CHANGELOG.md; grep -n "^## \|^### " docs/DECISIONS.md | tail -12; grep -n "080" docs/DECISIONS.md | head -60
  sed -n 735,800p docs/DECISIONS.md
  grep -n "포커스" docs/HANDOFF.md .workflow/PROJECT_CONTEXT.md docs/ROADMAP.md README.md docs/STORE.md | cut -c1-420; tail -5 S/review6/check.log
  sed -n 100,215p tests/unit/sort.test.ts
  ls -la S/e2e S/ | grep -v "\.py\|\.txt\|\.log" | tail -80
  sed -n 1,130p tests/e2e/tag-view.spec.ts; sed -n 560,640p tests/e2e/tag-view.spec.ts
  grep -n "showStatus(" src/gallery/*.ts | grep -n "label\|way\|keep\|'info'," ; grep -n "sayUpdated" -A 28 src/gallery/gallery.ts | head -60; grep -n "shortcutHint" -B3 -A 25 src/gallery/gallery.ts | sed -n 1,60p
  grep -n "^function setScope" -A 40 src/gallery/gallery.ts; sed -n 1860,1960p src/gallery/gallery.ts
  cat src/gallery/open-all.ts; grep -n "WHEEL_SIZE" -r src/gallery/*.ts | head; grep -n "export function wheelWindow" -A 25 src/gallery/rail.ts; grep -n "export function turnWheel" -A 14 src/gallery/rail.ts
  sed -n 60,140p branches/080-feature-finish-roadmap/DESIGN.md
  sed -n 440,510p branches/080-feature-finish-roadmap/ISSUES.md; echo ------; grep -n "## ISSUE-04[6-9]" -A 14 branches/080-feature-finish-roadmap/FIXES.md
  git diff --stat 8c7d4835960288d5fe07bfb70c6f454bf354cf58 HEAD -- src tests && sed -n 2425,2490p src/gallery/gallery.ts; echo ......; sed -n 2870,3070p src/gallery/gallery.ts
  sed -n 1088,1180p src/gallery/gallery.ts; echo ......; sed -n 1418,1500p src/gallery/gallery.ts; echo .....; sed -n 4120,4175p src/gallery/gallery.ts; echo ....; sed -n 4670,4692p src/gallery/gallery.ts
  grep -n "tag-folder" src/gallery/*.ts src/gallery/index.html | head -40; grep -n "function renderTagDetail" -A 75 src/gallery/gallery.ts | head -120
  sed -n 60,330p src/gallery/index.html | grep -n "id=\"\(main\|cards\|status\|dock\|tag-detail\|tag-cloud\|tag-bar\|tag-folders\|tag-rename\|tag-delete\|open-all\|watch-all\|empty\|search\|dock-editor\)\"" ; grep -n "tag-rename\|tag-delete\|tag-detail" src/gallery/index.html; sed 's/\x1b\[[0-9;]*m//g' S/review6/e2e.log | grep -c "✓"; sed 's/\x1b\[[0-9;]*m//g' S/review6/e2e.log | grep "✘\|failed" | head
  grep -n "folder-window\|folder-close\|folder-cards\|folder-path\|folder-maximize\|folder-name-input" src/gallery/index.html src/gallery/folder-window*.ts src/gallery/windows*.ts 2>/dev/null | head -50; ls src/gallery | head -80
  sed -n 150,200p src/gallery/index.html; grep -n "card-thumb-part\|card-thumb-text\|card-text-art\|card-thumb-editor" src/gallery/thumbnail-editor.ts | head -30; grep -n "function openPalette\|export async function chooseShow" -A 14 tests/e2e/fixtures.ts
  grep -n "R27\|R6 \|R6:\|R6\b\|R7\b" branches/080-feature-finish-roadmap/DESIGN.md | head -30; echo; cat docs/ROADMAP.md
  grep -rn "beforeToast\|focusBeforeToast\|backFromToast\|focusEdited\|wayTo\|clearStatus" --include=*.md --include=*.ts . --exclude-dir=node_modules --exclude-dir=dist | grep -v "^./branches/080" | head -30; echo ----; grep -n "되돌리기\|되돌리\|편집기\|알림" docs/HANDOFF.md .workflow/PROJECT_CONTEXT.md README.md docs/STORE.md | cut -c1-420 | head -60
  sed -n 1,75p src/gallery/undo.ts; echo ......; sed -n 3680,3830p src/gallery/gallery.ts
  sed -n 2010,2100p src/gallery/gallery.ts; echo ......; sed -n 2375,2424p src/gallery/gallery.ts; echo ....; sed -n 4048,4118p src/gallery/gallery.ts
  grep -n "function focusTarget" -B8 -A 32 src/gallery/gallery.ts; grep -n "function isFolderKind" -A 5 src/gallery/gallery.ts; grep -n "function tileOf" -A 12 src/gallery/gallery.ts
  sed -n 60,175p src/gallery/inline-edit.ts; echo .....; sed -n 325,440p src/gallery/tag-editor.ts
  sed -n 478,640p src/gallery/thumbnail-editor.ts
  grep -n "처음\|규칙\|CHANGELOG" README.md docs/HANDOFF.md CONTRIBUTING.md 2>/dev/null | cut -c1-240 | head -20; sed -n 1,24p CHANGELOG.md
  sed -n 40,72p docs/HANDOFF.md
  sed -n 1,60p .workflow/PROJECT_CONTEXT.md | cut -c1-900; grep -n "포커스\|되돌" .workflow/PROJECT_CONTEXT.md | cut -c1-600
  grep -n "edit.tagsFailed\|storageProblems\|onTagError\|tagView.closed\|sayTagGone(" src/gallery/gallery.ts | head -30; sed -n 3070,3175p src/gallery/gallery.ts
  grep -n "tagGoneSaid" src/gallery/gallery.ts; grep -n "function closeGoneTag\|openTagKey = undefined" -B 14 -A 14 src/gallery/gallery.ts | sed -n 1,90p; grep -n "PRESS_MS" src/gallery/gallery.ts | head -4
  sed -n 478,520p src/gallery/gallery.ts; grep -n "updatedTo\|update.done\|바뀐 점" tests/e2e/welcome.spec.ts | head -12; grep -n "DISABLED_KEYS\|shortcuts.hint\|offerShortcut" src/gallery/gallery.ts tests/e2e/*.ts | head; grep -n "close'" src/gallery/palette.ts | head; grep -n "addEventListener('close'" -B 3 -A 14 src/gallery/palette.ts | head -50
  grep -n "포커스" docs/DECISIONS.md | cut -c1-330 | head -60; grep -n "나중에 바뀐 것" -A 30 docs/DECISIONS.md | cut -c1-300 | head -50
  sed -n 42,76p docs/DECISIONS.md | cut -c1-360; sed -n 296,306p docs/DECISIONS.md | cut -c1-400
  D=branches/080-feature-finish-roadmap/DESIGN.md; grep -n "R27" $D; echo "--- R6/R7/R21"; grep -n "^- \`\?R\(6\|7\|21\)\b\|\*\*R\(6\|7\|21\)\*\*\|| R\(6\|7\|21\) |" $D | cut -c1-500; echo "--- 75,76,88,135"; for n in 75 76 88 135; do echo "[$n] $(sed -n ${n}p $D)"; done; echo "--- DECISIONS"; sed -n '768p;783p' docs/DECISIONS.md; echo "--- CHANGELOG"; sed -n 53p CHANGELOG.md; git diff 4a3d05bf0538dba83dbdc2d33acf8a2903d711d1...8c7d4835960288d5fe07bfb70c6f454bf354cf58 -- CHANGELOG.md | grep "^[+-]"
  sed -n '1144,1178p' src/gallery/gallery.ts; echo "......2455"; sed -n '2455,2490p' src/gallery/gallery.ts; echo "......2918"; sed -n '2918,2972p' src/gallery/gallery.ts; echo "......3052"; sed -n '3052,3062p' src/gallery/gallery.ts; echo "......prev target"; git show 4a3d05bf0538dba83dbdc2d33acf8a2903d711d1:src/gallery/gallery.ts | grep -n "beforeToast" ; git show 4a3d05bf0538dba83dbdc2d33acf8a2903d711d1:src/gallery/gallery.ts | sed -n '2455,2466p'; echo "......ISSUE heads"; grep -n "^## ISSUE-04[6-9]" -A 3 branches/080-feature-finish-roadmap/ISSUES.md | cut -c1-260
  sed -n 449,512p branches/080-feature-finish-roadmap/ISSUES.md; echo "=== FIXES"; grep -n "## ISSUE-04[6-9]" -A 12 branches/080-feature-finish-roadmap/FIXES.md; echo "=== DESIGN 77-87"; sed -n 77,87p branches/080-feature-finish-roadmap/DESIGN.md
  ```
- diff:

  ```
  git status --short | head -50; git log --oneline -15; git rev-parse HEAD main; ls -la; ls -la branches/080-feature-finish-roadmap/; wc -c branches/080-feature-finish-roadmap/*
  # → 깨끗함. HEAD 662600fe2289d565eb4a6d79696fbe9f2ac75165, main 0c8d716e7de23833d53db5d0466631bdae9bdf9c
  git diff --stat 4a3d05bf0538dba83dbdc2d33acf8a2903d711d1...8c7d4835960288d5fe07bfb70c6f454bf354cf58; git diff --name-status 4a3d05bf0538dba83dbdc2d33acf8a2903d711d1...8c7d4835960288d5fe07bfb70c6f454bf354cf58
  # → 12개 파일 M
  git diff 4a3d05bf0538dba83dbdc2d33acf8a2903d711d1...8c7d4835960288d5fe07bfb70c6f454bf354cf58 > S/prev-to-target.diff; wc S/prev-to-target.diff; grep -n '^diff --git' S/prev-to-target.diff
  # → 읽음(REVIEW.md 부분은 빼고)
  git diff --stat 8c7d4835960288d5fe07bfb70c6f454bf354cf58 HEAD; git status --porcelain --ignored | head -20; wc -l src/gallery/*.ts | tail -1; wc -l src/gallery/gallery.ts; cat .workflow/PROJECT_CONTEXT.md | wc -c; cat package.json playwright.config.ts vitest.config.ts tsconfig.json .gitignore
  git diff 8c7d4835960288d5fe07bfb70c6f454bf354cf58 HEAD
  # → 대상 뒤의 차이는 기록 문서뿐
  uptime; sysctl -n hw.ncpu machdep.cpu.brand_string; ps -Ao pid,ppid,%cpu,%mem,etime,command -r | head -25 | cut -c1-200; echo ---; git diff --name-status main...8c7d4835960288d5fe07bfb70c6f454bf354cf58 -- tests/unit/sort.test.ts src/gallery/sort.ts src/gallery/drag.ts; echo "(diff above: empty means unchanged from main)"; git log --oneline -3 -- tests/unit/sort.test.ts src/gallery/sort.ts
  # → 부하 11~12, 세 파일은 main과 같음
  git diff 4a3d05bf0538dba83dbdc2d33acf8a2903d711d1...8c7d4835960288d5fe07bfb70c6f454bf354cf58 -- tests/e2e/tag-view.spec.ts tests/e2e/undo.spec.ts
  git diff 4a3d05bf0538dba83dbdc2d33acf8a2903d711d1...8c7d4835960288d5fe07bfb70c6f454bf354cf58 -- CHANGELOG.md docs/DECISIONS.md; git diff 4a3d05bf0538dba83dbdc2d33acf8a2903d711d1...8c7d4835960288d5fe07bfb70c6f454bf354cf58 -- branches/080-feature-finish-roadmap/IMPLEMENTATION.md
  # → 읽음
  diff <(git diff --name-only main...8c7d4835960288d5fe07bfb70c6f454bf354cf58 | sort) <(grep -o '^| `[^|]*' branches/080-feature-finish-roadmap/IMPLEMENTATION.md | grep -o '`[^`]*`' | tr -d '`' | sort -u); echo "exit $?"; git diff --name-status main...8c7d4835960288d5fe07bfb70c6f454bf354cf58 | wc -l; sed -n 1,40p branches/080-feature-finish-roadmap/IMPLEMENTATION.md | cut -c1-260
  # → 차이 없음(exit 0), 97개
  sed -n 1318,1362p src/gallery/gallery.ts; git diff --stat 4a3d05bf0538dba83dbdc2d33acf8a2903d711d1...8c7d4835960288d5fe07bfb70c6f454bf354cf58 -- src; git diff main...8c7d4835960288d5fe07bfb70c6f454bf354cf58 -- src/gallery/gallery.ts | grep -n "openerId"
  # → src 3개 파일 +96/−54, openerId는 바뀌지 않음
  echo "--- main: end of an edit"; git show main:src/gallery/gallery.ts | grep -n "showStatus('')" ; git show main:src/gallery/gallery.ts | grep -n "const end = " -A 95 | grep -n "showStatus\|toTile\|focusTile\|setTimeout\|dropped\|nowhere\|seen" ; echo "--- previous target"; git show 4a3d05bf0538dba83dbdc2d33acf8a2903d711d1:src/gallery/gallery.ts | grep -n "function focusBeforeToast" -B 10 -A 8; git show 4a3d05bf0538dba83dbdc2d33acf8a2903d711d1:src/gallery/gallery.ts | grep -n "status.addEventListener('focusin'" -A 6
  grep -n "const seen = inSight(tile)\|focusTile(target, seen)\|let seen: boolean\|seen = card !== null\|seen ?? inSight\|focusEdited = toEdited\|return focusEdited\|function wayTo\|function clearStatus\|function focusBeforeToast\|status.addEventListener('focusin'\|const goOn = \|if (nowhere()) goOn\|showStatus(t('tagView.gone'" src/gallery/gallery.ts; git show main:src/gallery/gallery.ts | grep -c "focusBeforeToast\|beforeToast"; grep -n "조금도 보이지\|편집기(이름, 태그, 썸네일, 폴더 설정)를 연 채\|누르는 사이에 포커스가\|한 북마크의 태그 편집을 되돌린\|보이는 첫 태그로\|열 수 없는 북마크(북마클릿)\|타일 위의 편집기(이름\|그렇게 가려던 것이" branches/080-feature-finish-roadmap/DESIGN.md | cut -c1-80; grep -n "타일의 포커스:\|단추를 누른 뒤 포커스는" docs/DECISIONS.md | cut -c1-60; grep -n "보던 곳이 튀지" CHANGELOG.md | cut -c1-120
  git show main:src/gallery/inline-edit.ts | grep -n "blur\|returnFocus\|relatedTarget"; git show main:src/gallery/gallery.ts | sed -n 2236,2268p; git show main:src/gallery/gallery.ts | sed -n 2755,2790p; git show main:src/gallery/gallery.ts | grep -n "shortcuts.hintAction"
  git show main:src/gallery/gallery.ts | sed -n 2716,2752p; git show main:src/gallery/gallery.ts | grep -n "pressTimer\|PRESS_MS" | head -3; sed -n 3009,3026p src/gallery/gallery.ts; git show 4a3d05bf0538dba83dbdc2d33acf8a2903d711d1:src/gallery/gallery.ts | grep -n "showStatus('');" | head
  # → main에는 알림에서 돌아가는 코드 없음(0개), 이전 대상은 preventScroll뿐, 문제 2 ㉡의 코드는 main에도 있음
  git log --format='%h %an %s' 4a3d05bf0538dba83dbdc2d33acf8a2903d711d1..HEAD; git log -1 --format='%B' 8c7d4835960288d5fe07bfb70c6f454bf354cf58; git status --short | head -5; git rev-parse HEAD; ps -Ao pid,etime,command | grep -i "playwright\|review6" | grep -v grep | cut -c1-160 | head
  # → 커밋 형식 맞음, 깨끗함, 남은 프로세스 없음
  ```
- 빌드·시험:

  ```
  mkdir -p S/review6 && cd W && (date; npm run check; echo "exit: $?"; date) > S/review6/check.log 2>&1
  # → typecheck 통과, 단위 589 통과·1 시간 초과(작업 밖 원인), exit 1. 빌드·브라우저까지 가지 못함
  uptime && npm test 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -v "ExperimentalWarning\|trace-warnings" | tail -40; uptime
  # → 같은 시간 초과 1개(5054ms), 589/590
  uptime && npx vitest run tests/unit/sort.test.ts 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -v "ExperimentalWarning\|trace-warnings" | tail -25; echo "=== whole unit suite, 60 s per test ==="; npx vitest run --testTimeout=60000 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -v "ExperimentalWarning\|trace-warnings" | tail -12; uptime
  # → 18/18 통과, 이어서 44개 파일 590/590 통과
  (date; uptime; npm run test:e2e; echo "exit: $?"; uptime; date) > S/review6/e2e.log 2>&1
  # → 빌드 성공, 브라우저 344 passed (19.3m), exit 0
  uptime && npm test 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | tail -25; uptime; git status --short | head
  # → 부하가 내린 뒤 기본 설정으로 44개 파일 590/590 통과
  ```

  GitHub의 리눅스 확인(실행 51071943946, 같은 코드의 커밋 662600f)의 `npm run check` → 성공. 단위 590개, 브라우저 344개 통과(다시 돌린 시험 없음).
- 경계 값:

  기대는 `DESIGN.md:75~88`, `:135`에서 먼저 정했습니다. '같음'은 결과가 기대와 같다는 뜻입니다. 따로 적지 않으면 1000·1440px 모두입니다. 기대를 적은 확인 347개 가운데 326개가 같고, 14개는 문제 1이며, 7개는 아래 '기대와 달랐지만 문제로 쓰지 않은 것'입니다.

  **ISSUE-046** (다른 북마크를 지운 알림에서 되돌리기를 누름)
  - 이름 편집기, 안 고침(0·90·400ms) → 타일 A → 같음
  - 이름을 A2로 고침(0·90·400ms) → 타일 A2, 이어서 ⌘Z면 타일 A → 같음
  - 태그 편집기(1000은 타일, 1440은 독), 안 고침·침·뗌(0·90·400ms) → 타일 A → 같음
  - 썸네일 편집기, 글자만 치고 적용 안 함(0·90ms) → 타일 A → 같음
  - 폴더 타일의 이름 안 고침·고침, 폴더 설정(0·90ms) → 그 폴더 → 같음
  - 폴더 창 타일의 이름 안 고침·고침, 태그, 썸네일(0·90ms) → 창의 그 타일 → 같음
  - 독에서 폴더 창의 폴더 설정(1440, 0·90ms) → 창의 첫 타일, 빈 창이면 닫기 단추 → 같음
  - 태그를 고쳐 검색 결과·'태그 없음'·연 태그에서 빠짐 → 그 자리의 타일, 마지막이면 앞 타일, 하나뿐이면 body → 같음
  - 이름을 고쳐 검색에서 빠짐(90·500ms) → 옆 타일 → 같음
  - 태그 이름 바꾸기·합치기·지우기의 알림(0·90ms) → 태그 보기면 그 태그, 나왔으면 검색칸 → 같음
  - 옮기기 알림 → 고치던 타일. 옮긴 것 자신을 고쳤으면 창의 앞 타일, 창이 비면 body → 같음
  - 중복 정리 알림 → 고치던 타일 → 같음
  - 그사이 지워진 A의 이름을 고침(저장 실패) → '이름을 바꾸지 못했습니다'가 알림을 대신하고 옆 타일 → 같음
  - 눌렀다 밖에서 뗌 → 알림의 단추. 이어서 Enter → 타일 A2, ⌘Z → 이름이 되돌아간 타일 A → 같음
  - 마지막 타일의 이름 편집기에서 Tab 1번(1000) → 알림. 이어서 Enter·Space·⌘Z → 그 타일 → 같음
  - 1300ms 누름(이름 안 고침·고침, 태그) → 그 타일 → 같음
  - 두 번 빠르게 누름(1000) → 한 번만 되돌림, 타일 A2 → 같음
  - 편집기(이름·태그·썸네일)를 연 채 2000까지 내려가 바로 누름 → 그 타일, 스크롤 그대로 → 같음
  - 편집기 없이 타일 링크, 타일 단추 다섯(1000), 독 단추 넷(1440), 폴더 타일, 검색칸, 태그 줄의 태그, ›, 설정, 창의 타일, 창의 닫기, 태그 보기의 태그, 폴더 단추, '이름 바꾸기'에서 누름 → 그 자리 → 같음
  - 포커스가 없던 때(1000) → body → 같음
  - 누르는 사이 다시 그려짐: 타일 링크·단추, 독 단추, 태그 줄의 태그, ‹, ›, 태그 보기의 태그, 폴더 단추, 창의 경로, '하나만 남기기', 편집기(이름·폴더 설정) 뒤 → 같은 것 → 같음
  - 누르는 사이 없어짐: 타일 → 그 자리의 타일 / 태그 줄의 태그·› → 보이는 첫 태그 / 태그 보기의 태그·폴더 단추 → 연 태그 / 태그가 모두 → 검색칸 / '모두 열기' → body / 연 태그의 '이름 바꾸기'(1초 안) → 보이는 태그 → 같음

  **ISSUE-047**
  - 다섯에서 넷이 되어 ‹ ›가 없어짐 → 보이는 첫 태그 → 같음
  - 여섯에서 다섯(› 남음) → › 그대로 → 같음
  - 넷 밖으로 밀려난 #마, 없어진 #가나 → 보이는 첫 태그 → 같음
  - 하나뿐인 태그가 없어짐 → 검색칸 → 같음
  - 태그 보기의 #나가 없어짐 → 그 자리의 #다, #라를 열어 두었으면 #라 → 같음

  **ISSUE-048** (1000px)
  - 첫 타일의 태그 편집기 안 고침·침·Enter로 넣음·뗌, 이름 편집기 안 고침·고침 + Shift+Tab → 폴더 단추 '음악 · 1' → 같음
  - 폴더 16곳의 태그 → '폴더 8곳 더 보기' → 같음
  - 가려던 폴더 단추가 없어짐 → 연 태그 #재즈. 연 태그도 없어짐 → #록 → 같음
  - 다음 타일도 다시 그려짐 + Tab → 그 타일. 거기서 Shift+Tab → 앞 타일의 지우기 단추 → 같음
  - 검색 결과의 첫 타일(침·뗌) + Shift+Tab → 보기 메뉴(#view) → 같음
  - 폴더 단추를 마우스로 누름(0·90ms) → 폴더가 열림 → 같음. 눌렀다 밖에서 뗌 → 그 단추 → 같음
  - 폴더 창의 첫 타일 + Shift+Tab / Tab → 닫기 / M2 → 같음
  - 이름·태그 편집기(안 고침·고침)에서 검색칸 / 빈 곳을 누름 → 검색칸 / 그 타일 → 같음
  - 1440px 독의 태그 편집기 + Shift+Tab → 독의 '완료' 단추 → 같음

  **ISSUE-049** (북마클릿)
  - 이름을 '팝'으로 바꾸고 Enter(결과에서 빠짐), 검색 없이 Enter, 빈 곳 누름, 되돌리기(타일이 남음, 또는 90ms) → body → 같음
  - 이름을 고쳐 이미 빠진 뒤의 되돌리기(500ms) → 그 자리의 타일 A → 같음
  - 태그를 떼고 되돌리기 → 타일 B, 빈 곳(0·90ms) → body, 검색칸 → 검색칸 (1000) → 같음
  - 폴더 창의 북마클릿에서 그 창의 빈 곳 → 창에 남음. Enter(1000) → body → 같음

  **기대와 달랐지만 문제로 쓰지 않은 것(7개)**
  - '이름 바꾸기'에 포커스, 누르는 사이 그 태그가 없어짐(2개) → #재즈 → body. 1초를 넘겨 누른 탓이고(문제 2 ㉠과 같음), 1초 안이면 같습니다.
  - 연 태그를 떼고 Tab, 다음 타일도 빠짐(1개) → 타일 B → M1. 제 기대가 틀렸고, 둘째 자리에 온 M1이 설계대로입니다.
  - 태그를 고친 채 폴더 단추를 눌러 연 창을 마우스로 닫음(3개) → 그 단추 → body. 돌아간다는 약속은 키보드로 닫을 때뿐이고(`docs/DECISIONS.md:223`), Esc로 닫으면 맞습니다.
  - 1440px 독의 태그 편집기에 치고 Tab(1개) → body → 검색칸. 같은 페이지에서 되풀이할 때만 나왔고, 새 페이지에서는 body입니다.

  **결과만 적은 것**
  - 하나뿐인 태그의 하나뿐인 북마크에서 태그를 떼고 Shift+Tab → body(`DESIGN.md:86`의 "전과 같다")
  - 문제 2의 ㉠·㉡

  제 시험이 잘못돼 고쳐 다시 돌린 것은 B8(알림 문구), E5·E6(준비 단계), K1(스크롤을 튄 뒤에 잼)입니다.

  ```
  D=S/review6; R=W
  mkdir -p $D/spec && cd $D/spec && ln -sfn $R/node_modules node_modules && echo '{ "type": "module" }' > package.json
  cat > playwright.config.ts <<EOF
  (본문 생략)
  EOF
  cat > lib.ts <<'EOF'
  (본문 생략)
  EOF
  cat > a-editors.spec.ts <<'EOF'
  (본문 생략)
  EOF
  sed 's/\x1b\[[0-9;]*m//g' $D/e2e.log | grep -c "✓"

  D=S/review6/spec; cd $D
  cat > b-more.spec.ts <<'EOF'
  (본문 생략)
  EOF
  sed 's/\x1b\[[0-9;]*m//g' S/review6/e2e.log | grep -c "✓"; sed 's/\x1b\[[0-9;]*m//g' S/review6/e2e.log | grep "✘\|failed" | head

  D=S/review6/spec; cd $D
  cat > c-redrawn.spec.ts <<'EOF'
  (본문 생략)
  EOF
  sed 's/\x1b\[[0-9;]*m//g' S/review6/e2e.log | grep -c "✓"; sed 's/\x1b\[[0-9;]*m//g' S/review6/e2e.log | grep "✘\|failed" | head

  D=S/review6/spec; cd $D
  cat > d-leave.spec.ts <<'EOF'
  (본문 생략)
  EOF
  cat > e-rail-marklet.spec.ts <<'EOF'
  (본문 생략)
  EOF
  sed 's/\x1b\[[0-9;]*m//g' S/review6/e2e.log | grep -c "✓"; sed 's/\x1b\[[0-9;]*m//g' S/review6/e2e.log | grep "✘\|failed" | head; $D/node_modules/.bin/tsc --version; $D/node_modules/.bin/tsc --noEmit --strict --target ES2022 --module ESNext --moduleResolution bundler --types chrome,node --skipLibCheck lib.ts a-editors.spec.ts b-more.spec.ts c-redrawn.spec.ts d-leave.spec.ts e-rail-marklet.spec.ts 2>&1 | head -20
  # → 형식 오류 없음

  D=S/review6/spec; cd $D
  cat > f-edges.spec.ts <<'EOF'
  (본문 생략)
  EOF
  $D/node_modules/.bin/tsc --noEmit --strict --target ES2022 --module ESNext --moduleResolution bundler --types chrome,node --skipLibCheck lib.ts f-edges.spec.ts 2>&1 | head -20; grep -n "createImageBitmap\|decode()" -r W/src/gallery/*.ts | head; date; sed 's/\x1b\[[0-9;]*m//g' $D/../e2e.log | grep -c "✓"; sed 's/\x1b\[[0-9;]*m//g' $D/../e2e.log | grep "✘\|failed" | head

  D=S/review6; cd $D/spec && (node_modules/.bin/playwright test a-editors.spec.ts --grep "A1 name unchanged 1000 90|A2 name changed 1440 90|A9" > $D/a0.log 2>&1; echo "exit: $?" >> $D/a0.log); sed 's/\x1b\[[0-9;]*m//g' $D/a0.log | tail -60
  # → 4 passed
  D=S/review6; cd $D/spec && for f in a-editors b-more c-redrawn d-leave e-rail-marklet f-edges; do node_modules/.bin/playwright test $f.spec.ts > $D/$f.log 2>&1; echo "exit: $?" >> $D/$f.log; done
  # → a 48 통과 / b 55 통과·2 실패(제 문구) / c 17·2(1초 넘는 누름) / d 12·2(제 기대) / e 11·3(제 준비 단계) / f 7·2(문제 1)

  D=S/review6; cat > $D/spec/g-extra.spec.ts <<'EOF'
  (본문 생략)
  EOF
  for i in $(seq 1 30); do grep -q "^exit:" $D/b-more.log 2>/dev/null && break; sleep 5; done; sed 's/\x1b\[[0-9;]*m//g' $D/b-more.log | grep "RESULT|NG\|✘\|passed\|failed\|^exit" | head -40; sed 's/\x1b\[[0-9;]*m//g' $D/b-more.log | grep -c "RESULT|OK"

  D=S/review6; sed 's/\x1b\[[0-9;]*m//g' $D/b-more.log | grep -n "Received string" | head; sed -i '' "s/toContainText('저장하지 못했습니다')/toContainText('이름을 바꾸지 못했습니다')/" $D/spec/b-more.spec.ts; grep -n "바꾸지 못했습니다" $D/spec/b-more.spec.ts; grep "RESULT" $D/b-more.log | sed 's/\x1b\[[0-9;]*m//g' | cut -c1-230

  D=S/review6; cat >> $D/spec/g-extra.spec.ts <<'EOF'
  (본문 생략)
  EOF
  for i in $(seq 1 32); do grep -q "^exit:" $D/d-leave.log 2>/dev/null && break; sleep 5; done; sed 's/\x1b\[[0-9;]*m//g' $D/d-leave.log | grep "RESULT\|NOTE\|✘\|passed\|failed\|^exit" | cut -c1-260

  D=S/review6; cat >> $D/spec/g-extra.spec.ts <<'EOF'
  (본문 생략)
  EOF
  for f in e-rail-marklet f-edges; do [ -f $D/$f.log ] && { echo "== $f"; sed 's/\x1b\[[0-9;]*m//g' $D/$f.log | grep "RESULT\|NOTE\|✘\|passed\|failed\|^exit" | cut -c1-260; }; done

  D=S/review6; cd $D/spec && python3 -I - <<'EOF'
  (본문 생략)
  EOF
  node_modules/.bin/tsc --noEmit --strict --target ES2022 --module ESNext --moduleResolution bundler --types chrome,node --skipLibCheck lib.ts e-rail-marklet.spec.ts g-extra.spec.ts b-more.spec.ts 2>&1 | head; for i in $(seq 1 30); do grep -q "^exit:" $D/f-edges.log 2>/dev/null && break; sleep 5; done; sed 's/\x1b\[[0-9;]*m//g' $D/f-edges.log | grep "RESULT\|NOTE\|✘\|passed\|failed\|^exit" | cut -c1-260

  D=S/review6; cat > $D/spec/h-scroll.spec.ts <<'EOF'
  (본문 생략)
  EOF
  cd $D/spec && node_modules/.bin/tsc --noEmit --strict --target ES2022 --module ESNext --moduleResolution bundler --types chrome,node --skipLibCheck lib.ts h-scroll.spec.ts 2>&1 | head
  D=S/review6; cd $D/spec && (node_modules/.bin/playwright test h-scroll.spec.ts > $D/h-scroll.log 2>&1; echo "exit: $?" >> $D/h-scroll.log); sed 's/\x1b\[[0-9;]*m//g' $D/h-scroll.log | grep "RESULT\|NOTE\|✘\|passed\|failed\|^exit\|Error:" | cut -c1-260
  # → 3 통과·5 실패(모두 문제 1)
  D=S/review6; cd $D/spec && (node_modules/.bin/playwright test g-extra.spec.ts > $D/g-extra.log 2>&1; echo "exit: $?" >> $D/g-extra.log); sed 's/\x1b\[[0-9;]*m//g' $D/g-extra.log | grep "RESULT\|NOTE\|✘\|passed\|failed\|^exit\|Error:" | cut -c1-280
  # → 9 통과
  D=S/review6; cd $D/spec && (node_modules/.bin/playwright test e-rail-marklet.spec.ts b-more.spec.ts --grep "E5|E6|B8" > $D/e2-b8.log 2>&1; echo "exit: $?" >> $D/e2-b8.log); sed 's/\x1b\[[0-9;]*m//g' $D/e2-b8.log | grep "RESULT\|NOTE\|✘\|passed\|failed\|^exit\|Error:" | cut -c1-280
  # → 고쳐 다시 돌림, 9 통과

  cat >> S/review6/spec/g-extra.spec.ts <<'EOF'
  (본문 생략)
  EOF
  cd S/review6/spec && node_modules/.bin/playwright test g-extra.spec.ts --grep "G5" 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep "RESULT\|NOTE\|✘\|✓\|passed\|failed\|Error:" | cut -c1-240; uptime
  # → 1 통과

  cat > S/review6/spec/i-last.spec.ts <<'EOF'
  (본문 생략)
  EOF
  cd S/review6/spec && node_modules/.bin/tsc --noEmit --strict --target ES2022 --module ESNext --moduleResolution bundler --types chrome,node --skipLibCheck lib.ts i-last.spec.ts | head; (node_modules/.bin/playwright test i-last.spec.ts > ../i-last.log 2>&1; echo "exit: $?" >> ../i-last.log); sed 's/\x1b\[[0-9;]*m//g' ../i-last.log | grep "RESULT\|NOTE\|✘\|passed\|failed\|^exit\|Error:" | cut -c1-280
  # → 2 통과·3 실패(문제 1이 2개, 같은 페이지에서 되풀이한 탓 1개)

  cat > S/review6/spec/j-probe.spec.ts <<'EOF'
  (본문 생략)
  EOF
  cd S/review6/spec && python3 -I - <<'EOF'
  (본문 생략)
  EOF
  node_modules/.bin/playwright test j-probe.spec.ts 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | head -80
  # → 4 통과(새 페이지에서는 body)

  cat > S/review6/spec/j-probe.spec.ts <<'EOF'
  (본문 생략)
  EOF
  cd S/review6/spec && node_modules/.bin/playwright test j-probe.spec.ts 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | head -80
  # → 1 통과(같은 페이지에서 두 번째만 검색칸)

  cat > S/review6/spec/k-slow.spec.ts <<'EOF'
  (본문 생략)
  EOF
  cd S/review6/spec && node_modules/.bin/tsc --noEmit --strict --target ES2022 --module ESNext --moduleResolution bundler --types chrome,node --skipLibCheck lib.ts k-slow.spec.ts | head; (node_modules/.bin/playwright test k-slow.spec.ts > ../k-slow.log 2>&1; echo "exit: $?" >> ../k-slow.log); sed 's/\x1b\[[0-9;]*m//g' ../k-slow.log | grep "RESULT\|NOTE\|✘\|passed\|failed\|^exit\|Error:" | cut -c1-300
  # → 2 통과로 나왔지만 스크롤을 튄 뒤에 재서 버림
  cd S/review6/spec && python3 -I - <<'EOF'
  (본문 생략)
  EOF
  node_modules/.bin/tsc --noEmit --strict --target ES2022 --module ESNext --moduleResolution bundler --types chrome,node --skipLibCheck lib.ts k-slow.spec.ts | head; (node_modules/.bin/playwright test k-slow.spec.ts > ../k-slow.log 2>&1; echo "exit: $?" >> ../k-slow.log); sed 's/\x1b\[[0-9;]*m//g' ../k-slow.log | grep "RESULT\|NOTE\|✘\|passed\|failed\|^exit\|Error:" | cut -c1-400
  # → 스크롤을 이어서 적게 고쳐 다시 돌림. 타일에서 누름은 그대로, 이름 편집기에서 누름은 2000 → 264(문제 1)
  ```

  ```
  cat S/review6/check.log | sed 's/\x1b\[[0-9;]*m//g' | head -150
  sed 's/\x1b\[[0-9;]*m//g' S/review6/e2e.log | tail -5; sed 's/\x1b\[[0-9;]*m//g' S/review6/e2e.log | grep -c "✓"; uptime
  date; grep -m1 "Running" S/review6/e2e.log; uptime; sed 's/\x1b\[[0-9;]*m//g' S/review6/e2e.log | tail -3
  D=S/review6; ls -la $D $D/spec; date; uptime; sed 's/\x1b\[[0-9;]*m//g' $D/e2e.log | grep -c "✓"; sed 's/\x1b\[[0-9;]*m//g' $D/e2e.log | grep "✘\|failed" | head
  D=S/review6; date; uptime; sed 's/\x1b\[[0-9;]*m//g' $D/e2e.log | grep -c "✓"; sed 's/\x1b\[[0-9;]*m//g' $D/e2e.log | grep "✘\|failed" | head
  # ↑ 같은 명령을 세 번 실행
  D=S/review6; for i in $(seq 1 110); do grep -q "^exit:" $D/e2e.log && break; sleep 5; done; date; uptime; sed 's/\x1b\[[0-9;]*m//g' $D/e2e.log | grep -c "✓"; sed 's/\x1b\[[0-9;]*m//g' $D/e2e.log | grep "✘\|failed\|flaky" | head; tail -5 $D/e2e.log
  D=S/review6; date; uptime; sed 's/\x1b\[[0-9;]*m//g' $D/e2e.log | grep -c "✓"; sed 's/\x1b\[[0-9;]*m//g' $D/e2e.log | grep "✘\|failed\|flaky" | head; tail -3 $D/e2e.log
  D=S/review6; for i in $(seq 1 33); do grep -q "^exit:" $D/e2e.log && break; sleep 5; done; date; uptime; sed 's/\x1b\[[0-9;]*m//g' $D/e2e.log | grep -c "✓"; sed 's/\x1b\[[0-9;]*m//g' $D/e2e.log | grep "✘\|failed\|flaky" | head; tail -3 $D/e2e.log
  D=S/review6; for i in $(seq 1 34); do grep -q "^exit:" $D/e2e.log && break; sleep 5; done; date; uptime; sed 's/\x1b\[[0-9;]*m//g' $D/e2e.log | grep -c "✓"; sed 's/\x1b\[[0-9;]*m//g' $D/e2e.log | grep "✘\|failed\|flaky" | head; tail -3 $D/e2e.log; ps -Ao pcpu,pid,etime,command -r | head -12 | cut -c1-150
  D=S/review6; sleep 8; tail -12 $D/e2e.log | sed 's/\x1b\[[0-9;]*m//g'; head -12 $D/e2e.log; ls -la W/dist | head -20; cd W && git status --short | head; grep -c "clearStatus\|function wayTo" dist/gallery/gallery.js
  D=S/review6; for i in $(seq 1 34); do grep -q "^exit:" $D/a-editors.log 2>/dev/null && break; sleep 5; done; sed 's/\x1b\[[0-9;]*m//g' $D/a-editors.log | grep "RESULT|NG\|✘\|passed\|failed\|exit" | head -40; sed 's/\x1b\[[0-9;]*m//g' $D/a-editors.log | grep -c "RESULT|OK"
  D=S/review6; for f in a-editors b-more c-redrawn; do [ -f $D/$f.log ] && { echo "== $f"; sed 's/\x1b\[[0-9;]*m//g' $D/$f.log | grep "RESULT|NG\|✘\|passed\|failed\|^exit" | head -40; sed 's/\x1b\[[0-9;]*m//g' $D/$f.log | grep -c "RESULT|OK"; }; done; date; uptime
  D=S/review6; for i in $(seq 1 34); do grep -q "^exit:" $D/b-more.log 2>/dev/null && break; sleep 5; done; sed 's/\x1b\[[0-9;]*m//g' $D/b-more.log | grep "RESULT|NG\|✘\|passed\|failed\|^exit" | head -40; sed 's/\x1b\[[0-9;]*m//g' $D/b-more.log | grep -c "RESULT|OK"; grep -n "edit.renameFailed" W/src/gallery/messages.ts
  D=S/review6; for i in $(seq 1 34); do grep -q "^exit:" $D/c-redrawn.log 2>/dev/null && break; sleep 5; done; sed 's/\x1b\[[0-9;]*m//g' $D/c-redrawn.log | grep "RESULT\|NOTE\|✘\|passed\|failed\|^exit" | cut -c1-260
  D=S/review6; for i in $(seq 1 34); do grep -q "^exit:" $D/e-rail-marklet.log 2>/dev/null && break; sleep 5; done; sed 's/\x1b\[[0-9;]*m//g' $D/e-rail-marklet.log | grep "RESULT\|NOTE\|✘\|passed\|failed\|^exit" | cut -c1-260
  D=S/review6; sed 's/\x1b\[[0-9;]*m//g' $D/e-rail-marklet.log | sed -n '/1) e-rail/,$p' | head -120
  cat > S/review6/cmds.py <<'EOF'
  (본문 생략)
  EOF
  python3 -I S/review6/cmds.py 160
  cat > S/review6/cmds2.py <<'EOF'
  (본문 생략)
  EOF
  python3 -I S/review6/cmds2.py > S/review6/cmds.txt; wc S/review6/cmds.txt; sed -n 1,140p S/review6/cmds.txt
  sed -n 140,290p S/review6/cmds.txt
  cd S/review6 && for f in a-editors b-more c-redrawn d-leave e-rail-marklet f-edges g-extra h-scroll e2-b8 i-last k-slow; do printf "%s: " $f; sed 's/\x1b\[[0-9;]*m//g' $f.log | grep "RESULT|" | awk -F'|' '{c[$2]++} END {printf "OK %d NG %d", c["OK"], c["NG"]}'; sed 's/\x1b\[[0-9;]*m//g' $f.log | grep "passed\|failed$\|failed (" | tr '\n' ' '; echo; done; sed 's/\x1b\[[0-9;]*m//g' a-editors.log | grep "RESULT|" | cut -d'|' -f3- | cut -c1-200
  cd S/review6 && for f in b-more c-redrawn; do echo "== $f"; sed 's/\x1b\[[0-9;]*m//g' $f.log | grep "RESULT|\|NOTE|" | sed 's/^RESULT|//' | cut -c1-260; done
  cd S/review6 && for f in d-leave e-rail-marklet f-edges; do echo "== $f"; sed 's/\x1b\[[0-9;]*m//g' $f.log | grep "RESULT|\|NOTE|" | sed 's/^RESULT|//' | cut -c1-280; done
  cd S/review6 && for f in g-extra h-scroll e2-b8 i-last k-slow; do echo "== $f"; sed 's/\x1b\[[0-9;]*m//g' $f.log | grep "RESULT|\|NOTE|" | sed 's/^RESULT|//' | cut -c1-320; done; cd W && git status --short | head -5; git rev-parse HEAD; git diff --stat 8c7d4835960288d5fe07bfb70c6f454bf354cf58 HEAD -- src tests | tail -1
  # → 끝에서도 작업 트리는 깨끗하고 src·tests는 대상 커밋과 같음
  ```

  입력마다의 원래 결과 줄(RESULT·NOTE)은 `S/review6/`의 `.log` 파일에 있습니다.
- 실행·검증 명령: 없음(볼 것에 들지 않음)
- 작업 밖 원인으로 막힌 확인:

  - 단위 시험 `tests/unit/sort.test.ts`의 `nearestInRows … while the tiles slide`가 5초 제한을 두 번 넘었습니다. 그때 다른 세션의 작업으로 노트북 부하가 11~12였습니다. 시험과 `sort.ts`·`drag.ts`는 main과 같습니다.
  - 그래서 `npm run check`는 한 번에 끝까지 통과한 적이 없습니다(단위 시험에서 멈춤, 다시 돌리지 않음). 나눠 돌린 typecheck, 단위 590, 빌드, 브라우저 344는 모두 통과했습니다.
  - main에서도 같은 부하로 실패하는지는 기본 브랜치에서 실행해 봐야 알 수 있습니다.

리뷰가 돌려준 말을 옮겼다.

### 발행한 ISSUE

ISSUE-050(차단), ISSUE-051(권고).

## A 7차

대상 커밋: a978ff5 (리뷰: 서브 에이전트. 다시 하는 리뷰: 이전 대상 8c7d483, 볼 것 ISSUE-050~057과 R27. 사용 한도로 두 번 멈춰, 멈춘 곳부터 이어서 하게 했다)

아래의 차단 1과 권고 A~E는 '발행한 ISSUE'의 ISSUE-058~063이다. 명령의 긴 경로는 5차처럼 `W`(작업 트리)와 `S`(임시 폴더)로 줄여 적었다. 리뷰의 글:

**결론:** 차단 1, 권고 5. ISSUE-050·051·052·053·054·056·057은 고쳐졌습니다. ISSUE-055는 적힌 세 입력은 고쳐졌지만, 태그가 바뀔 때는 같은 문제가 남아 있습니다. 그래서 R27이 거짓입니다. 빌드와 전체 시험은 통과했습니다.

저장소 파일은 고치지 않았습니다(끝에 `git status --short` 깨끗함, HEAD 24fd464, 내가 띄운 프로세스 없음).

### R별 판정

| R | 판정 | 근거 |
| --- | --- | --- |
| R27 | **거짓** | 태그가 바뀌면 보던 곳이 밀린다(차단 1). `CHANGELOG.md:55`, `docs/HANDOFF.md:49`, `docs/DECISIONS.md:786`, `DESIGN.md:101`과 다르다. |
| R6 | 참 | ISSUE-051·052·053·054·056·057의 입력이 기대대로다. 남은 것은 권고 A~D. |

- **R27의 나머지는 맞음:**
  - IMPLEMENTATION 변경 표 98줄이 `git diff --name-status main...대상`의 98개와 종류까지 같습니다.
  - ROADMAP의 끝낸 것은 `[x]`(080)이고, 남은 `[ ]` 다섯에는 까닭이 있습니다.
  - `CHANGELOG.md:52~54`와 `docs/DECISIONS.md:768~770, 785, 787`은 실행 결과와 맞습니다.
- **그 밖의 R:** 볼 것이 아니어서 하나씩 다시 판정하지 않았습니다. 전체 시험은 통과했습니다.
- **"실행·검증 명령" 절:** 볼 것이 아니어서 프로젝트와 맞춰 보지 않았습니다.

### ISSUE별 확인

경계 값은 입력 → 기대 → 결과입니다. 따로 적지 않으면 1000·1440px 두 폭입니다.

#### ISSUE-050 — 예
기대는 모두 "스크롤은 그대로, 포커스만 그 타일로"입니다.
- 1000개 폴더를 지운 알림을 이름 편집기를 연 채 누르고 바로 휠(이름 안 고침·고침) → 2000 → 2000, 포커스는 고치던 타일.
- 마지막 타일의 이름·태그 편집기에서 Tab, 맨 위로, Enter → 0 → 0, 포커스는 그 타일. 1440px의 이름 편집기는 Tab이 독의 단추를 지나가서 그 독 단추로 감.
- 1440px 독의 태그 편집기에서 Tab, 내려감, Enter → 보던 줄 그대로.
- 눌렀다 밖에서 뗌(이름 안 고침·고침·썸네일), 내려가 다시 누름 → 보던 줄 그대로.
- 폴더 창 타일의 편집기에서 창의 목록을 내리고 Enter → 1500 → 1500, 포커스는 창의 그 타일.
- 타일이 다른 곳에서 지워짐, Enter → 보던 줄 그대로, 포커스는 그 자리에 온 타일.
- 되살아난 것이 보던 곳 위쪽이면 스크롤 값은 36~47px 늘지만 맨 위 줄은 제자리입니다.

#### ISSUE-051 — 예
- ㉠ 90·1300·3000ms 누름 → 되돌려짐 → 모두 '되돌렸습니다.'와 함께 되돌려짐.
- ㉡ 누르고 있는 사이 끝남, 먼저 뗌 × 북마크·폴더·읽지 못한 사진 → 되돌려지고 말이 남음 → 모두 그러함.
- 누르지 않음 → 저장되면 알림을 지우고, 읽지 못하면 남김 → 그러함.
- 키보드로 갈 때 한 경우가 남습니다(권고 A).

#### ISSUE-052 — 예
1440px, 북마크·폴더 × 저장됨·읽지 못함·저장 못함 × 다음에 한 일 다섯(B 고름, B의 태그·이름·사진 편집기, 빈 곳) = 30가지.
- B를 고르거나 빈 곳을 누름 → 사진이 보임 → 바로 보임.
- 읽지 못함·저장 못함 → 말함 → 모두 '썸네일을 바꾸지 못했습니다: …'.
- 다음 편집기의 포커스와 치던 글은 그대로입니다. 이어 연 편집기가 있을 때 보이는 때는 권고 D.

#### ISSUE-053 — 예
저장됨·읽지 못함 × 그사이 한 일(없음, 지우기, 옮기기, 새 폴더, 이름, 단추로 되돌림, ⌘Z), 1440px은 독이 옮겨 간 뒤의 ⌘Z도.
- 그사이 B를 지움 → ⌘Z로 B가 돌아옴 → '되돌렸습니다: ‘B’ 지우기'.
- 한 일 없음, 저장됨 → 되돌릴 것 없음 → '되돌릴 것이 없습니다.'
- 한 일 없음, 읽지 못함 → 앞선 변경을 되돌림 → '되돌렸습니다: ‘C’ 지우기'.
- 나머지도 기대대로입니다. 권고 B·C가 있습니다.

#### ISSUE-054 — 예
기대는 모두 "단추를 누르기 전의 자리"입니다.
- 설정(언어·테마·배경·설정 단추 × 누름, 밖에서 뗀 뒤 Enter, 포커스 뒤 Enter) → 설정 단추.
- 독의 단추 다섯에서 와서 밖에서 뗀 뒤 Enter → 그 타일.
- 다른 창에 두 번 갔다 옴(타일·검색칸·보기 메뉴) → 그 자리.
- 단추 위에서 ⌘Z 두 번 → 그 자리.
- '설정하기'로 연 창을 Esc·×로 닫음(타일·이름 칸·설정·검색칸) → 그 자리. 타일이 그사이 없어졌거나 처음부터 포커스가 없었으면 설정 단추.
- '바뀐 점'(타일·이름 칸·설정) → 그 자리. 처음부터 없었으면 body.

#### ISSUE-055 — **아니오(일부 남음)**
- **고쳐진 것** (목록·작은·보통·큰 타일 × 포커스 있음·없음):
  - 위쪽 북마크의 이름이 바뀜, 폴더에 하나 늚·줆 → 모두 제자리.
  - 위의 1개·13개가 빠지거나 들어옴 → 목록 보기 11/11 제자리, 타일 보기는 한 칸씩만 밀림.
  - 옮긴 타일의 되돌리기(단추·키) → 줄 제자리, 포커스는 그 자리에 온 타일.
  - 보이던 것이 모두 빠짐, 목록이 짧아짐, 열린 태그, 중복, 폴더 보기, 폴더 창 네 보기 → 설계대로.
  - 여기서 지우기·되돌리기·이름 바꾸기 → 네 보기 모두 설계대로.
- **남은 것:** 태그가 바뀔 때(차단 1).

#### ISSUE-056 — 예
이름 바꿈·합침·지움 × 사진 저장됨·읽지 못함 × 이어서 연 사진·태그·이름 편집기·둘 연속 → 늦어도 편집기가 닫힌 뒤 되돌려짐 → 단추로 누른 것은 모두 그러함.

#### ISSUE-057 — 예
1440px, 타일 있는·빈·되돌린 것이 든 폴더 × 저장됨·읽지 못함·저장 못함 × 누름·누른 채 끝남·밖에서 뗀 뒤 Enter = 27가지.
- 누름 → 되돌려지고 편집기는 저장이 끝날 때 닫힘 → 그러함. 포커스는 창의 닫기 단추.
- 읽지 못함 → 편집기가 남음 → 포커스는 '사진 올리기'.
- 저장이 먼저 실패하면 그 말이 '되돌리기' 알림을 대신해 단추가 없어집니다. `DESIGN.md:81`의 "저장하지 못했을 때만 … 그 말이 알림을 대신한다"와 같습니다.

### 실행한 확인

- 다시 읽기:

  - DESIGN.md, IMPLEMENTATION.md, ISSUES.md·FIXES.md의 050~057, CHANGELOG.md, docs/ROADMAP.md·DECISIONS.md·HANDOFF.md, `.workflow/PROJECT_CONTEXT.md`를 `cat`·`sed -n`·`awk`·`grep -n`과 Read로 읽음
  - `src/gallery/`의 gallery.ts·undo.ts·dock.ts·render.ts·thumbnail-editor.ts·shortcuts-window.ts, `src/storage/`의 thumbnail-store.ts·metadata-store.ts·folder-color-store.ts, `tests/e2e/`의 fixtures.ts·undo.spec.ts·custom-thumbnails.spec.ts·png.ts, package.json과 시험 설정을 같은 방법으로 읽음. 이 읽기 명령들의 줄 범위까지는 옮기지 못했습니다.
- diff:

  - `git status --short && git branch --show-current && git log --oneline -15 && ls -la branches/080-feature-finish-roadmap/ && wc branches/080-feature-finish-roadmap/*` → 깨끗함
  - `git diff --stat 8c7d4835960288d5fe07bfb70c6f454bf354cf58...a978ff5dfee9bf119701b5ab5bd5fc8a4af39d35 && git diff --name-status 8c7d4835960288d5fe07bfb70c6f454bf354cf58...a978ff5dfee9bf119701b5ab5bd5fc8a4af39d35` → 17개 수정, +1230/−108
  - `git diff 8c7d4835960288d5fe07bfb70c6f454bf354cf58...a978ff5dfee9bf119701b5ab5bd5fc8a4af39d35 > S/re.diff && wc S/re.diff && grep -n '^diff --git' S/re.diff` → 2000줄, 모두 읽음
  - `git diff --name-status main...a978ff5dfee9bf119701b5ab5bd5fc8a4af39d35 > S/review7/names.txt`와 `node -e`로 변경 표 비교 → 98 = 98, 다른 것 없음
  - `git rev-parse HEAD main && git diff --stat a978ff5dfee9bf119701b5ab5bd5fc8a4af39d35 HEAD && git diff --stat a978ff5dfee9bf119701b5ab5bd5fc8a4af39d35 HEAD -- src tests` → 대상 뒤로 바뀐 것은 FIXES.md·ISSUES.md뿐
  - `git diff main...a978ff5dfee9bf119701b5ab5bd5fc8a4af39d35 --stat -- CHANGELOG.md`, `git show main:CHANGELOG.md | sed -n 25,45p`
  - `git show main:src/gallery/gallery.ts > S/review7/main-gallery.ts`, `git show main:src/gallery/gallery.ts | grep -n …` → main에도 같은 `refreshTags`·`refreshThumbnails`·`holdPage`
  - `git diff main...a978ff5dfee9bf119701b5ab5bd5fc8a4af39d35 -- src/gallery/gallery.ts | grep -n …`(두 번)
- 빌드·시험:

  - `mkdir -p S/review7 && cd W && (date; uptime; npm run check; echo "exit: $?"; uptime; date) > S/review7/check.log 2>&1`
    → 형 검사 통과, 단위 시험 44파일 591개 통과, 빌드 됨, 브라우저 시험 353개 통과(12.0분), `exit: 0`

  GitHub의 리눅스 확인(실행 51222400125, 같은 코드의 커밋 24fd464)의 `npm run check` → 성공. 단위 591개, 브라우저 353개 통과(다시 돌린 시험 없음).
- 경계 값: 입력 → 기대 → 결과는 위의 'ISSUE별 확인'과 ISSUE-058~063에 있다. `cd S/review7/spec` 뒤 `./node_modules/.bin/playwright test …`로 실행했다.

  | 뒤에 붙인 것 | 본 것 |
  | --- | --- |
  | `place-tags.spec.ts --grep '1000 all'`(두 번), `--grep-invert '1000 all'` | 차단 1 ㉠ |
  | `place-tags2.spec.ts` | 차단 1 ㉠(태그 줄, ⌘Z) |
  | `place-one.spec.ts` | 차단 1 ㉠·㉡ |
  | `place-tag-here.spec.ts` | 차단 1 ㉡(여기서) |
  | `place-looks.spec.ts`, `place-looks2.spec.ts`, `place-both.spec.ts`, `place-bulk.spec.ts` | 차단 1 ㉢ |
  | `place-055.spec.ts --grep '1000'`, `--grep '1440'` | ISSUE-055 제자리 |
  | `place-055b.spec.ts`, `place-055b.spec.ts creep.spec.ts --grep "055 a\|creep"` | ISSUE-055 제자리 |
  | `place-more.spec.ts` | 열린 태그·중복·폴더·폴더 창 |
  | `place-here.spec.ts`, `place-here.spec.ts --grep "here 1"` | 여기서 바꾼 것, 권고 E |
  | `scroll-050.spec.ts`(두 번), `scroll-050.spec.ts --grep "050-2..6 1000"` | ISSUE-050 |
  | `issue-051.spec.ts`, `issue-051-keys.spec.ts issue-051.spec.ts --grep "keys\|㉡"` | ISSUE-051, 권고 A |
  | `issue-052.spec.ts`(두 번) | ISSUE-052, 권고 D |
  | `issue-053.spec.ts`, `issue-053.spec.ts --grep 1000` | ISSUE-053, 권고 C |
  | `issue-054.spec.ts`, `issue-054b.spec.ts` | ISSUE-054 |
  | `issue-056.spec.ts --grep "056 1000"`, `--grep "056 1440"` | ISSUE-056 |
  | `issue-057.spec.ts` | ISSUE-057, 권고 B |

  - 처음에 실패한 것(`scroll-050`, `issue-051`, `issue-052`, `issue-053` 1000px, `place-055b`, `place-here`)은 모두 내 시험의 잘못이었습니다. 고쳐 다시 돌려 통과했습니다.
  - `place-looks`는 두 폭 모두 중간에 크롬의 분당 저장 횟수 제한에 걸려 멈췄습니다. 작은·큰 타일은 이 시험으로 재지 못했고, 멈추기 전까지 잰 값만 썼습니다.
  - 시험 원문과 로그 일부는 `S/review7/`에 있습니다(임시 폴더라 지워질 수 있음).
- 실행·검증 명령: 없음(볼 것에 들지 않음)
- 작업 밖 원인으로 막힌 확인:

  없습니다. 다만 다음은 직접 확인한 것이 아닙니다.
  - main에서는 실행하지 않았습니다. 차단 1이 main에서도 같은지는 main에서 실행해 봐야 확실합니다.
  - 다른 PC의 변경은 서비스 워커에서 `chrome.storage.sync`와 `chrome.bookmarks`를 바꿔 흉내 냈습니다. 다른 창에 갔다 온 것은 포커스 이벤트로 흉내 냈습니다.

리뷰가 돌려준 말을 옮겼다.

### 발행한 ISSUE

ISSUE-058(차단), ISSUE-059~063(권고). ISSUE-055는 다시 열었다.

## A 8차

대상 커밋: 3d73875 (리뷰: 서브 에이전트. 다시 하는 리뷰: 이전 대상 a978ff5, 볼 것 ISSUE-055·058~063과 R27)

아래의 권고 1·2는 '발행한 ISSUE'의 ISSUE-064·065다. 명령의 긴 경로는 리뷰가 쓴 대로 `$R`(작업 트리)과 `$S`(임시 폴더)로 줄여 적었다. 리뷰의 글:

**결론:** 차단 0건, 권고 2건입니다. 볼 것의 ISSUE 7개는 모두 고쳐졌고 R27은 참입니다. 빌드와 전체 시험은 모두 통과했습니다.

확인은 HEAD `00dfdb5`에서 했습니다. 대상 커밋 `3d73875`와 다른 것은 `FIXES.md`와 `ISSUES.md`뿐이라 소스와 시험은 같습니다.

저장소의 파일은 고치지 않았고 `git status --short`는 비어 있습니다. 시험이 만드는 `dist/`, `test-results/`, 캐시만 바뀌었습니다. 임시 파일은 `$S` 아래의 `h/`, `dist*/`, `check.log`, `rereview.diff`입니다.

### R별 판정

**R27: 참**
- ROADMAP: 끝낸 것은 `[x]`와 (080), 남은 것은 까닭과 함께 있습니다.
- CHANGELOG, HANDOFF, PROJECT_CONTEXT, DECISIONS의 080 부분을 코드·측정과 맞춰 봤습니다. 어긋난 것은 아래 권고 1의 드문 자리 하나뿐입니다(`docs/DECISIONS.md:786`의 "크롬에 맡긴다").
- IMPLEMENTATION 변경 표 98줄은 `git diff --name-status main...3d73875`의 파일과 정확히 같습니다(기계 비교).

### ISSUE별 확인

| ISSUE | 고쳐졌는지 | 근거 |
| --- | --- | --- |
| 055 | 예 | 옮기기 되돌리기, 위쪽의 이름·폴더·더함·뺌, 끌기, 하나만 남기기에서 맨 위에 보이던 줄이 모두 제자리(m2 208단계, m7 끌기 85가지, 3,000개 24단계) |
| 058 | 예 | ISSUE에 적힌 ㉠㉡은 모두 0건(m1 416단계). ㉢은 80단계 중 1건이 3~4px(권고 2). `keepPlaces`를 끈 사본에서는 같은 측정이 52단계 중 26건 밀려, 측정이 문제를 잡는 것도 확인. 다만 ㉠ 셋째 줄의 입력은 목록의 첫 줄이 일부 보이는 자리에서 남아 있어 권고 1로 적음 |
| 059 | 예 | 두 폭에서 여섯 가지 모두 Tab으로 간 '되돌리기'가 Enter로 됨 |
| 060 | 예 | 브라우저 9가지 모두 기대대로. 모델 견줌 200,000번(⌘Z 338,292번) 틀림 0 |
| 061 | 예(문서) | `DESIGN.md:71`의 새 글과 실제가 같음 |
| 062 | 예(문서) | `DESIGN.md:88`의 새 글과 실제가 같음 |
| 063 | 예 | 두 폭에서 Delete 바로, 2.6초 뒤, 키를 누른 뒤에는 옆 타일이 보이게 스크롤. 2초 안이거나 휠만 굴렸으면 스크롤하지 않음 |

### 실행한 확인

- 다시 읽기:

  명령을 하나하나 옮기지 않고 묶어 적습니다. `Read`, `cat`, `sed -n`, `grep -n`, `awk`로 아래를 읽었습니다. 기다리며 로그를 본 `sleep`·`tail`·`ps`도 뺐습니다.
  - 기록 폴더의 DESIGN, IMPLEMENTATION, FIXES(전체), ISSUES(제목 전체와 055~063)
  - `.workflow/PROJECT_CONTEXT.md`, `CHANGELOG.md`, `docs/ROADMAP.md`, `docs/HANDOFF.md`(전체), `docs/DECISIONS.md`(080 절과 706~710줄), README·STORE·PRIVACY(되돌리기·사진 줄만)
  - `src/gallery/`의 `gallery.ts`(관련 부분), `undo.ts`, `render.ts`, `view.ts`, `dock.ts`, `tag-editor.ts`, `inline-edit.ts`, `thumbnail-editor.ts`, `photo-store.ts`, `preview-watch.ts`, `search.ts`, `styles/*.css`의 관련 부분, `src/storage/`의 두 저장소
  - `tests/e2e/`의 `undo.spec.ts`, `custom-thumbnails.spec.ts`, `drag-sort.spec.ts`, `fixtures.ts`의 관련 부분, `package.json`, `playwright.config.ts`

  "실행·검증 명령" 절은 볼 것이 아니라 따로 실행해 맞춰 보지 않았습니다. 적힌 명령이 `package.json`과 맞는 것만 읽어 확인했습니다.
- diff:

  ```
  git status --short | head -20; git log --oneline -15; git rev-parse HEAD; ls -la branches/080-feature-finish-roadmap/; wc -c branches/080-feature-finish-roadmap/*
  git diff --stat a978ff5dfee9bf119701b5ab5bd5fc8a4af39d35...3d73875b67257007903d5e9b7b26965c0343d223; echo ---; git diff --name-status main...3d73875b67257007903d5e9b7b26965c0343d223
  git diff a978ff5dfee9bf119701b5ab5bd5fc8a4af39d35...3d73875b67257007903d5e9b7b26965c0343d223 > $S/rereview.diff; wc $S/rereview.diff; grep -n '^diff --git' $S/rereview.diff
  git diff --stat 3d73875b67257007903d5e9b7b26965c0343d223 HEAD; git diff 3d73875b67257007903d5e9b7b26965c0343d223 HEAD -- branches/080-feature-finish-roadmap/ISSUES.md; cat tests/e2e/fixtures.ts
  git diff a978ff5dfee9bf119701b5ab5bd5fc8a4af39d35...3d73875b67257007903d5e9b7b26965c0343d223 -- src/ tests/unit
  git diff a978ff5dfee9bf119701b5ab5bd5fc8a4af39d35...3d73875b67257007903d5e9b7b26965c0343d223 -- CHANGELOG.md docs/ branches/080-feature-finish-roadmap/DESIGN.md branches/080-feature-finish-roadmap/IMPLEMENTATION.md; tail -1 $S/check.log
  diff <(git diff --name-status main...3d73875b67257007903d5e9b7b26965c0343d223 | awk '{print $NF}' | sort) <(grep -oE '^\| `[^`]+`' branches/080-feature-finish-roadmap/IMPLEMENTATION.md | sed 's/^| `//;s/`$//' | sort -u) | head -60; grep -c '^| `' branches/080-feature-finish-roadmap/IMPLEMENTATION.md
  ```
  - 작업 트리는 깨끗합니다. 이전 대상과는 12개 파일(+593/−70), main과는 98개 파일이 다릅니다. 변경 표와의 차이는 없습니다.
  - 셋째 명령(경로 없는 diff, 1,063줄)을 읽었습니다. 그 안의 `REVIEW.md` 부분은 근거로 쓰지 않으므로 읽지 않았습니다.
  - main의 코드는 `git show main:src/gallery/gallery.ts`를 `grep`·`sed`·`awk`로 이어 읽기만 했습니다(`refreshTags`, `applyFilter`, `holdPage`, `openEditor`).
- 빌드·시험:

  ```
  (time npm run check) > $S/check.log 2>&1; echo "exit $?" >> $S/check.log
  ```
  타입 검사와 빌드 통과, 단위 시험 44파일 592개 통과, 브라우저 시험 354개 통과(14.0분), exit 0. 실패·건너뜀·흔들림은 없습니다.

  GitHub의 리눅스 확인(실행 51317944366, 같은 코드의 커밋 00dfdb5)의 `npm run check` → 성공. 브라우저 354개 통과(다시 돌린 시험 없음).
- 경계 값:

  스크립트는 `$S/h`에 있고, `$S/dist`는 이 빌드의 사본입니다(`$R/dist`와 `cmp` 같음). 기대값은 앞에 적은 DESIGN 문장에서 먼저 정했습니다. 폭은 1000px과 1440px, 보기는 목록·작은·보통·큰 타일입니다.

  | 입력 | 기대 | 결과 |
  | --- | --- | --- |
  | 다른 곳에서 태그를 붙이고 뗌(위의 1개·8개·30개, 머리줄에 가린 줄, 첫 태그·마지막 태그, 태그 10개), 검색 있음·없음 | 맨 위 줄 제자리(:101) | 416단계 0건 |
  | 옮기기 되돌리기(단추, ⌘Z), 위의 이름·폴더·더함·뺌, 독에서 태그 고치기 | 같음 | 208단계 0건 |
  | 중복·태그 없음 등 다른 보기 / 폴더 창 / 480px 폭 | 같음 | 152 / 112 / 16단계 0건 |
  | 썸네일과 태그가 한꺼번에, 잇따라 | 같음 | 1000px 40단계 중 1건(권고 2), 1440px 40단계 0건 |
  | 그려진 적 없는 위쪽, 결과가 거의 다 빠짐, 하나도 안 남음 | 갈 수 없으면 끝까지, 안 남으면 스크롤 안 함(:101~102) | 96단계 중 14건 표시. 12건은 목록이 짧아 스크롤할 수 없는 때로 문서대로임. 2건은 측정이 동기화 저장소의 분당 쓰기 한도를 넘긴 탓으로 봄(큰 타일만 따로 돌리니 100개 모두 돌아옴) |
  | 배율 2·1.5·1.25 / 북마크 3,000개 | 제자리 | 36 / 24단계 0건 |
  | 끌어서 옮기고 ⌘Z | 제자리 | 85가지 0건 |
  | 여기서 고친 타일이 결과에서 빠짐, 하나만 남기기, 폴더 이름 | 제자리. 고친 타일이 일부만 보였으면 보이게 스크롤(:100~101) | 96가지 중 15건 표시. 모두 머리줄에 일부 가린 타일을 고친 때라 문서대로임 |
  | 편집기를 연 동안 다른 곳에서 바뀌고, 닫음 | 제자리 | 96가지 0건 |
  | 첫 줄이 일부 보일 때 태그 줄이 생기고 없어짐 | 제자리(:102) | 검색 없으면 0px, 검색 중 56px(권고 1) |
  | 태그 보기에서 태그를 열지 않고 내린 채 태그 하나가 늚·줆 | 정한 것 없음 | 스크롤 값 그대로. 새 태그 뒤의 태그만 한 줄 넘어감. 이 작업이 바꾼 동작이 아님(코드로 봄) |
  | 059: 태그를 떼고 Tab으로 '되돌리기'에 간 뒤 Enter, 여섯 가지 | 되돌려짐 | 두 폭 모두 됨 |
  | 060: 저장 둘 실패(두 순서), 셋 실패, 폴더와 북마크, 하나만 성공(두 순서), 사이에 지움, 사이에 되돌림, 같은 편집기의 두 실패 | 모두 못 하면 앞선 변경을 되돌릴 수 있음, 하나라도 저장했으면 없음(:71) | 9가지 기대대로 |
  | 061: 저장 중 빈 검색칸 ⌘Z(편집기 열림·닫힘), 저장 뒤, 저장 못 한 뒤 | 열렸으면 말 없음, 닫혔으면 '되돌릴 것이 없습니다.', 못 했으면 다시 됨(:71) | 기대대로 |
  | 062: 북마크·폴더 사진 저장 중 이름·태그·썸네일 편집기를 엶 | 폴더 사진은 닫힌 뒤, 북마크 사진은 이름 칸일 때만 닫힌 뒤(:88) | 기대대로 |
  | 063: 되돌린 뒤 Delete, 2.6초 뒤, 키 뒤, 2초 안, 휠만, 되돌리지 않은 때 | :100 | 두 폭 모두 기대대로 |
  | 3,000개에서 다른 곳이 태그 하나를 바꿈(걸린 시간) | 정한 것 없음 | 긴 작업의 가운데 값 54~73ms, 최대 83ms. 끈 사본은 대부분 50ms 아래 |

  ```
  node $S/h/undo-model.mjs; tail -3 $S/h/m1.log
  cd $S/h && VERBOSE=1 WIDTHS=1000 VIEWS=list,medium BYS=-20 node m1.mjs 2>&1 | tail -80
  cd $S/h && (time node m1.mjs) > m1.log 2>&1; tail -40 m1.log
  cd $S && rm -rf dist-nokeep && cp -R dist dist-nokeep && python3 - [스크립트] ; cd h && EXT=$S/dist-nokeep WIDTHS=1000 VIEWS=list,medium BYS=-20 timeout 170 node m1.mjs 2>&1 | tail -30
  cd $S/h && VERBOSE=1 WIDTHS=1000 VIEWS=list,medium timeout 175 node m2.mjs 2>&1 | tail -70
  cd $S/h && python3 - [스크립트] ; (time node m2.mjs) > m2.log 2>&1; cat m2.log
  cd $S/h && VERBOSE=1 ONLY=DE WIDTHS=1440 timeout 170 node m2.mjs 2>&1 | tail -30
  cd $S/h && timeout 175 node m4.mjs 2>&1 | tail -40
  cd $S/h && sed 's/`062 the photo of ${what}, B/`062 [open ${open}, still ${still}] the photo of ${what}, B/' m4.mjs > m4b.mjs && for n in 1 2 3; do ONLY="062 A rename" timeout 100 node m4b.mjs 2>&1 | tail -3; done
  cd $S/h && for kind in tags thumb; do for n in 1 2; do ONLY="062 A $kind" timeout 100 node m4b.mjs 2>&1 | tail -2; done; done
  cd $S/h && timeout 175 node m5.mjs 2>&1 | tail -40
  cd $S/h && node m5b.mjs; echo ----; node m5b.mjs shift
  cd $S/h && VERBOSE=1 ONLY=looks WIDTHS=1000 timeout 177 node m3.mjs 2>&1 | tail -45
  cd $S/h && (time (ONLY=scopes node m3.mjs; ONLY=windows node m3.mjs; ONLY=edges node m3.mjs; ONLY=narrow node m3.mjs)) > m3a.log 2>&1; cat m3a.log
  cd $S/h && for w in 1000 1440; do VERBOSE=1 ONLY=edges VIEWS=large WIDTHS=$w timeout 80 node m3.mjs; done
  cd $S/h && (time (VERBOSE=1 ONLY=scale node m3.mjs; ONLY=many VERBOSE=1 node m3.mjs)) > m3b.log 2>&1; cat m3b.log
  cd $S/h && ONLY=looks WIDTHS=1440 timeout 178 node m3.mjs; ONLY=looks WIDTHS=1000 VIEWS=large timeout 60 node m3.mjs
  cd $S/h && WAIT=120 HEIGHTS=1 timeout 100 node d1.mjs
  cd $S/h && (time timeout 580 node d2.mjs) > d2.log 2>&1; cat d2.log
  cd $S/h && python3 - [스크립트] ; (for ext in dist dist-nokeep; do echo "== $ext"; EXT=$S/$ext WIDTHS=1000,1440 VIEWS=small,medium,large COUNT=30 node d2.mjs; done; echo "== dist x2"; SCALE=2 WIDTHS=1000,1440 VIEWS=small,medium,large COUNT=30 node d2.mjs) > d2.log 2>&1; cat d2.log
  cd $S/h && (echo "== dist"; node d3.mjs; echo "== dist-nokeep"; EXT=$S/dist-nokeep node d3.mjs) > d3.log 2>&1; cat d3.log
  cd $S/h && timeout 175 node m6.mjs
  cd $S/h && VERBOSE=1 ONLY=drag WIDTHS=1000 timeout 175 node m7.mjs
  cd $S/h && sed -i '' 's/const \[from, to\] = \[inSight.at(-1), inSight\[0\]\];/const [from, to] = [inSight.at(-2), inSight[0]];/' m7.mjs && grep -c "inSight.at(-2)" m7.mjs && ONLY=drag timeout 178 node m7.mjs
  cd $S/h && (time (ONLY=leave,keep,folder VERBOSE=1 node m7.mjs)) > m7.log 2>&1; cat m7.log
  cd $S/h && python3 - [스크립트] ; (time (ONLY=leave,keep,folder node m7.mjs)) > m7.log 2>&1; cat m7.log
  cd $S/h && node d4.mjs; echo; CLOSE=only node d4.mjs; echo; VIEW=large node d4.mjs; echo; BY=-20 node d4.mjs
  cd $S/h && timeout 175 node m8.mjs
  cd $S && rm -rf dist-start && cp -R dist dist-start && grep -n "if (first < 1) return" dist-start/gallery/gallery.js && python3 - [스크립트] ; cd h && EXT=$S/dist-start timeout 170 node m8.mjs
  cd $S && sed -n 9405,9450p dist/gallery/gallery.js && rm -rf dist-wide && cp -R dist dist-wide && python3 - [스크립트] ; cd h && for e in dist dist-nokeep dist-wide; do echo "== $e"; EXT=$S/$e WAIT=100 COUNT=13 timeout 60 node d1.mjs | tail -1; done
  cd $S/h && EXT=$S/dist-wide WIDTHS=1000 VIEWS=small,medium,large COUNT=30 timeout 170 node d2.mjs
  cd $S/h && timeout 178 node m9.mjs
  cd $S/h && timeout 170 node m10.mjs
  cd $S/h && for e in dist dist-nokeep; do echo "== $e"; EXT=$S/$e timeout 85 node perf.mjs; done
  for e in dist dist-start; do echo "== $e"; EXT=$S/$e timeout 60 node m11.mjs; done
  cd $S && rm -rf dist-top && cp -R dist dist-top && python3 - [스크립트] ; cd h && export EXT=$S/dist-top && echo "== rank"; timeout 40 node m11.mjs; echo "== elsewhere"; timeout 120 node m8.mjs
  cd $S/h && EXT=$S/dist-top timeout 170 node m10.mjs
  ```
  처음 돌릴 때 내 스크립트 탓으로 어긋난 것은 고치거나 따로 돌려 다시 쟀습니다.
  - m2 2건: 앞 구간의 태그가 남음
  - m4 1건: 앞 경우의 사진이 남음
  - m7 끌기 2건: 단축키 안내에 가린 타일을 끎
  - m7 멈춤: 없는 타일을 가리킴
  - d2 멈춤: 쓰기 한도
- 실행·검증 명령: 없음(볼 것에 들지 않음)
- 작업 밖 원인으로 막힌 확인:

  없습니다. 다만 두 가지 한계가 있습니다.
  - "다른 PC"의 변경은 실제 두 기기가 아니라 확장의 서비스 워커에서 동기화 저장소와 북마크를 바꿔 흉내 냈습니다.
  - 권고 1이 main에서도 같은지는 main을 실행해 봐야 확실합니다.

리뷰가 돌려준 말을 옮겼다.

### 발행한 ISSUE

ISSUE-064, ISSUE-065(둘 다 권고).

둘 다 A가 다음 작업으로 미루자고 반박해 철회했다(`FIXES.md`). 고칠 것이 없다는 뜻이 아니라, 권고라 이 작업을 막지 않는다는 뜻이다.

A 확인: `git diff --name-only 3d73875 HEAD -- . ':!branches/'` → 비어 있음(대상 커밋 뒤로는 기록 폴더의 문서만 바뀜). main의 빌드로 ISSUE-064의 입력을 잼 → 두 폭·네 보기에서 같은 56px.

## 최종 확인

대상 커밋: 3d73875

| 항목 | A |
| --- | --- |
| 요청을 모두 충족(정식은 완료 조건 R까지) | [x] |
| 실행한 확인이 모두 통과(정식은 빌드·전체 시험) | [x] |
| 남은 ISSUE 없음 | [x] |
| 기록 문서가 실제 변경과 맞음 | [x] |
| 병합 허가 | [x] |
