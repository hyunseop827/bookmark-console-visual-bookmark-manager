# 로드맵

2026-12-13 전체 점검(추가·삭제·개선 후보 57개를 찾아 반박 검증)으로 정리했습니다.

- 목표: 지금 상태로 먼저 웹스토어에 올리고 계속 업데이트합니다. 기준은 내가 매일 편하게 쓰는 것(북마크 1~3천 개)이고, 나 같은 사람이 대상입니다.
- 쓰는 법: 한 줄을 작업 하나(브랜치)로 고칩니다. 병합되면 `[x]`로 바꾸고 작업 번호를 적습니다. 일부만 했으면 한 것은 `[x]` 줄로, 남은 것은 `[ ]` 줄로 나눕니다.
- 괄호 안은 근거 위치와 크기입니다(S 반나절 이하 · M 하루~이틀 · L 그 이상). 근거 위치는 파일과 함수 이름으로 적습니다. 줄 번호는 코드가 바뀌면 틀려서, 줄 번호가 있는 줄은 그 줄을 적은 때의 것입니다.

## 1. 출시 전

- [x] 확장 이름(Bookmark Console), 영어 등록 문안, 방침 연락처·시행일, 스크린샷 다시 찍기와 작은 홍보 타일 (075)
- [x] 미리보기를 끄면 대기·진행 중인 요청도 멈추기 — 지금은 권한만 돌려주고 대기열은 계속 나가, PRIVACY.md의 "끄면 요청을 멈춥니다"와 어긋남 (src/gallery/gallery.ts:1694, src/gallery/web-previews.ts:315 · S) (076)
- [x] 미리보기는 보이는 타일부터 요청하기 — 지금은 켜면 화면과 상관없이 모든 북마크를 한꺼번에 줄 세우고, 결과마다 모든 타일을 훑고 캐시를 따로 쓰며, 페이지를 `</head>`에서 멈추지 않고 1MB까지 읽음 (src/gallery/gallery.ts:1658, src/gallery/gallery.ts:547, src/gallery/web-previews.ts:245 · M) (076)
- [x] 저장소 열기가 실패하면 빈 탭 대신 까닭과 다시 열기 — 시작 코드에 오류 처리가 없고, 사진 하나가 깨져도 갤러리가 뜨지 않음 (src/gallery/gallery.ts:237, src/gallery/gallery.ts:3320, src/gallery/photo-store.ts:127 · S) (076)
- [x] 최소 크롬 114 → 116 — `runtime.getContexts`가 116부터라 114·115에서는 아이콘을 눌러도 열리지 않음 (src/manifest.json:7, src/background/open-gallery.ts:42 · S) (076)
- [x] 소스 공개와 라이선스 — 비상업적 이용만 허용(PolyForm Noncommercial 1.0.0), LICENSE·소개 README, 환영 화면의 '오픈소스'를 '소스 공개'로 (src/gallery/welcome.ts:15, src/gallery/messages.ts:164 · S) (076)
- [ ] GitHub 저장소를 공개로 바꾸기 — 직접. 지금은 비공개라 환영 화면의 링크가 다른 사람에게는 404
- [x] 스크린샷에 썸네일이 보이게, 영어판도 — 지금은 바깥 요청을 모두 끊고 찍어 첫 글자 그림만 나옴. 가짜 og:image로 채움 (076)
- [x] PRIVACY.md 남은 빈틈 — 빠진 저장 항목(폴더 창 위치·최근 옮긴 폴더), og:image가 다른 호스트(CDN)일 수 있음, 다시 확인하는 주기(찾음 30일·없음 7일·실패 1일) (076)
- [ ] 직접 확인: `chrome://bookmarks`에 '이 기기에만'과 계정 북마크가 따로 보이는지 — 그렇다면 갤러리가 엉뚱한 북마크바를 홈으로 잡을 수 있음. 지금은 첫 폴더를 북마크바로 가정하고 크롬 134+의 `folderType`을 쓰지 않음 (src/gallery/bookmarks.ts의 `flattenBookmarks` · 확인 S, 고치기 M)
- [ ] 방침에 웹스토어의 제한적 사용(Limited Use) 문장 넣기 — 지금 PRIVACY.md에 없음. 넣을 글(읽고 정하기. 넣으면 시행일도 그날로): '이 확장은 다루는 데이터를 제한적 사용(Limited Use) 요건을 포함한 크롬 웹스토어 사용자 데이터 정책에 맞게 씁니다.' / 'Bookmark Console uses the data it handles in line with the Chrome Web Store User Data Policy, including its Limited Use requirements.' (docs/PRIVACY.md · S)
- [ ] 올린 뒤 손 점검 — 새 프로필에 설치, 한글 태그 입력, 두 PC 동기화('목록에 없음'으로 올리면 확장 ID가 고정돼 확인할 수 있음), VoiceOver, 200% 확대, 영어 크롬 (S)

## 2. 매일 쓰는 편의

- [x] 태그 관리 — 이름 바꾸기·합치기·지우기, 전체 태그 보기. 지금은 북마크마다 하나씩만 고치고, 대소문자만 다른 태그가 레일에 따로 나오며, 휠은 4개씩만 보임 (src/storage/metadata-store.ts:146, src/gallery/gallery.ts:1296, src/gallery/rail.ts:22 · M) (078)
  - 078(`feature/078-tag-view-quick-add`)에서 이렇게 작업:
    - 검색창 오른쪽에(721px 이상에서 아이콘만으로도 들어가지 않으면 검색창 바로 아래 줄에) 보기 전환 '보여 줄 것'(전체·북마크·폴더·태그)을 두고, 검색창 안 범위 메뉴는 뺐다. 보기는 기억하지 않는다(늘 전체로 열림).
    - 북마크는 폴더 안까지 모든 북마크를 하나씩 따로 보이고, 그 안의 거르기 [모두·태그 없음·중복]으로 태그 없음과 중복을 옮겼다. 폴더는 모든 폴더만 보인다.
    - 태그는 모든 태그를 타일로 늘어놓고, 많이 쓴 태그일수록 글자를 크게 보인다(로그 눈금 최대 5단계, 가장 큰 단계는 강조색). 태그 보기로 바꾸면 타일이 북마크 타일처럼 차례로 들어온다. 많이 쓴 순·이름순 정렬, 검색창은 태그 이름을 거른다.
    - 태그를 누르면 그 아래에 '#태그 · 북마크 N개 · 폴더 M곳', 그 태그의 북마크가 든 폴더 칩(많이 든 폴더부터 8곳, 나머지는 '폴더 N곳 더 보기', 누르면 폴더 창), 그 북마크가 바로 보인다.
    - 이름 바꾸기(같은 이름의 태그가 있으면 물은 뒤 합침)·지우기(북마크에서 떼기, 북마크는 그대로)는 모든 북마크에 한 번에 하고, 8초 동안 되돌릴 수 있다. 타일에서 F2·Delete도 된다.
    - 대소문자만 다른 태그는 한 태그로 보인다. 저장된 철자는 그대로 두고, 통일은 이름 바꾸기로 한다.
    - 폴더 자체에는 태그를 붙이지 않았다('폴더 M곳'은 그 태그의 북마크가 든 폴더). 폴더 태그는 써 본 뒤 정한다.
- [x] 보고 있는 페이지에서 바로 태그 달기 — 우클릭 "태그 달기…", 북마크가 아니면 북마크까지. 새 권한 없음 (src/background/capture.ts:109 · M) (078)
  - 078(`feature/078-tag-view-quick-add`)에서 이렇게 작업:
    - 웹 페이지 우클릭(고른 글자·그림·영상·소리 위에서도. 링크 글자 위에는 없고, 링크가 걸린 그림 위나 링크 글자를 고른 때는 보이며 지금 페이지를 북마크한다) → '북마크 콘솔' → '북마크 추가…', 툴바 아이콘 우클릭 → '이 페이지 북마크 추가…', 또는 크롬 단축키(처음 제안 Alt+Shift+S, 크롬 단축키 설정에서 바꿈). '태그 달기…' 대신 사용자가 정한 '북마크 추가'다.
    - 누르면 바로 북마크한다: 작은 창에서 마지막으로 고른 폴더(없으면 북마크바) 끝에, 이름은 탭 제목. 같은 페이지의 북마크가 있으면 새로 만들지 않고 그것을 연다. 결과는 툴바 배지(✓·!).
    - 그다음 툴바 팝업으로 작은 창이 뜬다(팝업을 열 수 없으면, 예: 크롬 127 전, 따로 뜬 작은 창). 이름·폴더(지금 폴더, 최근, 나머지, 글자로 거르기)·태그(쓰던 태그 제안)를 바로 바꾸고(칩이 되지 않은 태그 글도 창이 닫힐 때 저장), 새로 만든 북마크는 '북마크 취소'로 지운다. 열린 갤러리에도 바로 보이고, 다른 곳에서 바뀐 태그·폴더는 작은 창이 따른다.
    - 새 권한은 없다(activeTab·contextMenus 그대로). 그 탭의 주소와 제목만 읽는다. 탭 없이 온 단축키(전역 단축키 등)는 앞의 탭의 주소를 읽지 못하면 북마크하지 않고 그렇게 알린다.
- [ ] 동기화 공간 보기와 정리 — 경고 문구는 '태그 저장 공간'이지만 실제로는 썸네일·폴더 꾸미기까지 합친 양. 주소·글자 썸네일은 약 496개에서 미리 알림 없이 막힘. 지운 북마크의 태그·썸네일·사진이 쌓임 → 설정에 KB·항목 수를 보이고, 누를 때만 정리하고, 만료된 캐시는 자동 정리 (src/storage/metadata-store.ts의 `usage`, src/gallery/messages.ts의 `storage.nearLimit`, src/storage/quota.ts의 `TAG_ITEMS_RESERVED` · S~M)
- [ ] 키보드 되돌리기 — 되돌리기 단추가 8초 뒤 사라지는 알림 안에만 있음 → Ctrl/⌘+Z, 포커스가 있는 동안 타이머 멈춤. 독이 숨는 1000px 이하에서도 폴더로 옮기기 (src/gallery/gallery.ts의 `UNDO_MS`·`showStatus`, src/gallery/render.ts의 `createCard` · M)
- [ ] 검색 결과 '모두 열기' — 유튜브 이어 보기(`watch_videos`)는 지금도 되는지 먼저 확인 (src/gallery/youtube.ts의 `parseYouTubeUrl` · S)
- [x] 버전을 한 곳(`src/manifest.json`의 `version`)에서 관리, 쓰는 사람이 알아챌 변경은 `CHANGELOG.md`에 (079)
- [ ] 업데이트 알림 — 계속 업데이트할 거라 첫 업데이트 전에. 알릴 내용은 `CHANGELOG.md`에 있음 (src/background/welcome.ts의 `welcomeOnInstall` · S)
- [ ] 첫 실행 다듬기 — 권한 창 전에 미리보기가 하는 일 설명, 북마크 0개 안내, 툴바 고정 안내 (src/gallery/welcome.ts의 `startWelcome`, src/gallery/messages.ts의 `welcome.previewsAbout`·`empty.none` · M)
- [ ] 맥 밖의 갤러리 키 — 리눅스·윈도의 크롬은 Alt+Shift+B를 자기 키(북마크바로 가기)로 써서 갤러리에 주지 않음. 그곳에서는 키를 정하라는 알림(049)을 보고 `chrome://extensions/shortcuts`에서 정하기 전까지 갤러리 키가 없음. 플랫폼마다 다른 키를 제안할지는 사용자가 정함 (src/manifest.json의 `commands` · S)
- [ ] 한글을 치는 동안의 검색 — 조합 중인 글자(예: '음ㅇ')는 어디에도 맞지 않아, 결과가 잠깐 비었다가 글자가 완성되면 돌아옴(079 전과 같음) → 조합 중에 결과가 비게 되면 앞의 결과를 그대로 두는 것을 생각 (src/gallery/gallery.ts의 `applyFilter` · S)
- [ ] 거절된 태그 저장 뒤의 내보내기·가져오기 — 둘 다 태그 저장을 기다리지만, storage.sync가 거절한 쓰기(공간 모자람 등)는 알림만 하고 멈추지 않아 마지막 태그 편집 없이 이어짐(079 전과 같음) → 거절되면 멈추고 그렇다고 알리기 (src/storage/metadata-store.ts의 `write`, src/gallery/gallery.ts의 `backupData`·`importBackup` · S)

## 3. 개발 흐름(노트북 열 줄이기)

- [x] 전체 확인을 GitHub Actions로 — 문서 밖의 파일을 바꾼 push마다 `npm run check`를 원격에서 돌림(`.github/workflows/check.yml`) (079)
- [ ] AGENTS.md의 '전체 시험'을 GitHub의 확인 결과로 대신할지 정하기 — 사용자가 정함 (AGENTS.md · S)
- [x] 브라우저 시험의 1초 이상 고정 대기와 앱의 저장 지연 기다리기 → 페이지 시계(`page.clock`)와 조건 대기 (079)
- [ ] 브라우저 나눠 쓰기(할지 먼저 정하기) — 시험마다 새 브라우저에 약 0.8초(띄우기 0.53·환영 탭 0.15·닫기 0.1). 나눠 쓰면 시험마다 0.5초쯤, 약 300개에서 2분 반쯤 줄지만 시험끼리 상태가 섞일 수 있음 (tests/e2e/fixtures.ts의 `test`, playwright.config.ts · M)
- [x] 브라우저 시험으로만 지키던 순수 로직을 단위 시험으로 — 폴더 값 옮기기(`folder-carry.test.ts`), 배지 시간(`badge.test.ts`), 검색 순위(`search.test.ts`) (079)
- [ ] 폴더 창의 카드 높이 시험이 지키는 규칙 — `folders.spec.ts`의 'a folder with many bookmarks shows every card at full height, text rows included'는 `tiles.css`의 `grid-auto-rows: max-content`(018)를 `auto`로 바꿔도 통과하고, 줄 높이를 100px로 억지로 낮춰야 실패함(079에서 확인) → 그 규칙이 아직 필요한지 알아보고, 필요하면 규칙이 없어진 것을 시험이 잡게 (tests/e2e/folders.spec.ts, src/gallery/styles/tiles.css · S)

## 4. 다듬기와 구조(그 부분을 고칠 때)

- [x] 검색 속도 — 3천 개로 재 보고 고침. 잰 값은 `docs/DECISIONS.md`의 079 절 (079)
- [ ] gallery.ts를 책임별 모듈로 — 한 번에 말고 그 부분을 고칠 때 조금씩. 079에서 폴더 값 옮기기(`folder-carry.ts`)와 검색 순위(`search.ts`의 `ranked`)를 뺌 (L)
- [x] gallery.css를 구역별 파일 29개로(`src/gallery/styles/`), 빌드는 한 파일로 (079)
- [x] 세 저장소에 복사된 한도 검사를 하나로(`src/storage/quota.ts`), 화면 설정 열쇠를 표 하나로(`src/gallery/settings.ts`) (079)
- [x] 작은 글자 대비 4.5:1, 고대비 모드, 움직임 줄이기 (079)
- [ ] 고대비 모드의 남은 빈틈 둘 — 폴더마다 보기를 정한 폴더 창의 보기 단추는 테두리가 우리 강조색으로 남음(더 구체적인 규칙이 이김). 고른 거르기 칩 안쪽에 강조색 선이 남음(그림자가 꺼지지 않음) (src/gallery/styles/forced-colors.css · S)
- [ ] 배경 그림 위의 포커스 링 — 그림 위에 바로 그리는 강조색 링(레일 태그, 구역 도구 등)은 그림의 색에 따라 잘 보이지 않을 수 있음. 재 보지 않음 (src/gallery/styles/controls.css·rail.css의 `:focus-visible` · S)
- [x] 쉴 때 배경 애니메이션 멈추기 (079)
- [x] 끄는 동안 모든 타일 위치를 다시 재는 일 줄이기 (079)
- [x] 다국어 마무리 — 영어 화면의 날짜·시간 형식, 크롬 언어를 바꾼 뒤의 우클릭 메뉴 (079)
- [x] 보안 마무리 — 백업 파일 크기 상한(512MB). 리다이렉트 중간 주소와 메시지 보낸 쪽 확인은 하지 않기로 함(까닭은 `docs/DECISIONS.md` 079) (079)
- [ ] 끄는 중 안내를 묻는 `:has()` — `.section-head:has(> .drag-hint:not([hidden]))` 때문에 타일을 보이거나 숨길 때마다 크롬이 목록 전체의 스타일을 다시 계산함(3천 개에서 검색 글자마다 15~20ms쯤, 079에서 잼) → `#drag-hint`를 `.section-tools` 바로 앞에 두고 `:has()` 대신 `+`로 (src/gallery/styles/home.css, src/gallery/index.html · S)
- [ ] 태그 편집기가 열린 동안의 태그 글 — 다른 곳에서 바뀐 태그가 편집기의 칩에는 바로 보이지만 타일·레일의 글은 편집이 끝난 뒤 바뀜 → 함께 바뀌게 (src/gallery/gallery.ts의 `onTagsChanged`·`tagsPending` · S)
- [ ] 태그 되돌리기 뒤의 포커스 — 태그 보기 밖에서 태그 이름 바꾸기·지우기의 되돌리기를 누르면, 되돌린 뒤 누른 단추가 사라져 포커스가 페이지 처음으로 감(078부터) (src/gallery/gallery.ts의 `undoTagEdit` · S)
- [ ] theme-boot.js 줄이기 — 두 페이지가 head에서 먼저 읽는 theme-boot.js(64KB)가 theme.ts → i18n.ts → messages.ts를 거쳐 화면 글 표 전체를 담음(079 전부터) → 테마를 정하는 데 필요한 것만 (src/gallery/theme-boot.ts · S)

## 5. 지울 것(동작은 그대로)

- [x] 화면에 나올 수 없는 '동기화됨' 문구·초록 점·`--ok` 색 (079)
- [x] 안 쓰는 CSS 변수 2개(`--sheen-soft`, `--plate-shadow-strong`), 아무도 읽지 않는 class 3개(`palette-backup`, `palette-reset`, `card-thumb-close`) (079)
- [x] 시험에서만 쓰는 src 함수·상수 6개(`parseTagInput`, `duplicatesOf`, `parseFolderColors`, `allTags`, `KEY_LENGTH`, `lang`)와 body의 `data-view`, 어디서도 가져다 쓰지 않는 export(80여 개) (079)
- [x] 스토어 zip에 들어가는 빌드 전용 `icon-small.svg` — 넣지 않을 파일은 `scripts/shipped.mjs` 한 곳 (079)
- [x] 틀린 주석 — `FolderShapeStore`의 설명 등 지금 코드와 맞지 않던 주석 (079)
- [x] 낡은 문서 — PROJECT_CONTEXT, HANDOFF, DECISIONS의 차례, STORE와 PUBLISH_GUIDE 겹침 (079)
- [ ] (선택) `design/` 로고 시안 94개(1.27MB) — 지워도 git 기록에는 남음

## 6. 나중에

- 여러 타일을 골라 한꺼번에 태그 달기·옮기기·지우기 (L)
- 화면 설정(테마·배경·보기·정렬)을 모든 PC에 같게 (M)
- 주소창에서 태그로 찾기(omnibox) (M)
- 다른 도구의 태그 가져오기, 태그를 담은 북마크 HTML 내보내기 (M)
- 최근 연 북마크(`dateLastUsed` — 갤러리에서 연 것도 바뀌는지 확인 뒤) (S)

## 하지 않기로 한 것(점검에서 반박됨)

- 쓰는 기능 빼기(단축키 바꾸기 등) — 모두 씀
- 옛 저장값 호환 코드 떼기 — 백업 파일 호환에 필요(054·069·074)
- 폴더 색(`fc`)·모양(`fs`) 저장소 합치기 — 항목 하나에 담을 폴더 수가 절반이 됨
- '없음'을 확인하는 한 줄짜리 회귀 시험 떼기 — 얻는 것이 없음
