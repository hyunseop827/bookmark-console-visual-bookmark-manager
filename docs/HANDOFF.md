# 핸드오프

새 세션이 이어서 일할 때 보는 문서입니다. 무엇이 어느 파일에 있는지, 코드를 더할 때 지킬 것, 시험에서 알아 둘 것, 알려진 함정만 적습니다.
정한 것과 이유는 `docs/DECISIONS.md`(작업 번호순), 작업마다의 기록은 `branches/<번호>-…/`, 할 일은 `docs/ROADMAP.md`, 쓰는 사람이 알아챌 변경은 `CHANGELOG.md`, 작업 방식은 `AGENTS.md`, 실행·시험 명령과 GitHub의 확인은 `.workflow/PROJECT_CONTEXT.md` §17에 있습니다.
쓰는 법: 동작이 바뀌어 아래 글이 틀리게 되면 그 줄을 고칩니다. 끝난 작업의 목록, 시험 수, 줄 번호는 적지 않습니다(금방 틀립니다).

## 화면과 코드

파일은 따로 적지 않으면 `src/gallery/` 아래입니다. 페이지의 몸통은 `gallery.ts`, 글은 `messages.ts`, 모양은 `styles/`의 구역별 파일입니다(`gallery.css`는 그 파일들을 차례로 불러오기만 함).

| 보이는 것 | 코드 | 결정 |
| --- | --- | --- |
| 열기: 툴바 아이콘·단축키(맥 Alt+Shift+B, 그 밖 Alt+Shift+G 제안), 이미 열린 탭으로 | `src/manifest.json`의 `commands`, `src/background.ts`, `src/background/open-gallery.ts` | 002, 049, 080 |
| 홈이 되는 북마크바(둘이면 계정의 것), 이 기기에만 있는 폴더의 이름과 차례(계정의 폴더 뒤), 꾸미기 열쇠의 첫 자리(그 벌 안에서의 자리) | `bookmarks.ts`의 `bookmarkBar`·`readBookmarkTree`·`topPlace` | 054, 080 |
| 시작: 그리기 전에 테마·배경, 저장소를 못 열 때 안내 | `theme-boot.ts`, `start-failure.ts`, `gallery.ts`의 `load`·`loadAndDraw` | 030, 076, 080 |
| 상단 바: 검색창, `보여 줄 것`, 시계, `설정` | `index.html`, `gallery.ts`의 `syncDockTop`(바 높이 `--bar-height`와 독 자리)·`startClock` | 055, 061 |
| 보기 전환(전체·북마크·폴더·태그)과 북마크의 거르기(모두·태그 없음·중복) | `rail.ts`(`Category`, `SHOW_CHOICES`, `BOOKMARK_FILTERS`, `shownChoice`), `gallery.ts`의 `setScope`·`showScope`·`scopeChoice` | 078 |
| 검색: 낱말, `#태그`, 맞는 정도 순 | `search.ts`, `gallery.ts`의 `applyFilter`·`orderResults`(자리가 바뀐 타일만 옮김)·`holdPage`(결과가 바뀌는 동안 스크롤 고정 끄기), 북마크마다 한 번 만든 찾을 글자 `searchTexts`, 한글 조합 중에는 `searchAsTyped` | 029, 047, 054, 059, 079, 080 |
| `모두 열기`와 `유튜브로 이어 보기` | `open-all.ts`, `youtube.ts`의 `watchVideosUrl`, `gallery.ts`의 `bookmarksToOpen`, 단추가 생겨도 타일이 밀리지 않게 하는 폭 `styles/controls.css` | 080 |
| 타일과 목록, 등장 움직임, 정렬, 타일 크기, 다시 그린 뒤 포커스와 보던 곳 | `render.ts`(`createCard`·`createFolderCard`·`renderTiles`), `view.ts`, `sort.ts`, `fallback-art.ts`, `gallery.ts`의 `rememberFocus`·`keepPlace` | 031, 045, 046, 048, 051, 052, 080, 081 |
| 독(창 폭 1001px부터): 고른 타일이나 앞 폴더 창의 폴더, 그 안의 편집기 | `dock.ts`, `tag-editor.ts`, `thumbnail-editor.ts`, `inline-edit.ts`, `gallery.ts`의 `openEditor` | 042, 060, 063 |
| 폴더 창 여러 개 | `folder-window.ts`(창 하나), `folder-windows.ts`(여러 창), `gallery.ts`의 `openFolder`·`wireWindow` | 044, 056, 065 |
| 폴더 타일과 꾸미기: 색·모양·글자·이미지, 이름을 바꾸거나 옮겨도 따라가기 | `render.ts`의 `createFolderPicture`·`createPaper`(폴더 타일에 처음 항목을 `FOLDER_PREVIEWS` 4개까지 줌), `folder-name.ts`, `folder-colors.ts`, `folder-shape.ts`(모양마다 보이는 항목 수 `shapeSlots`: 격자 4, 기본·카드·캡슐 3), `src/storage/folder-color-store.ts`(색 `fc`·모양 `fs`), `src/storage/folder-look-store.ts`(글자·주소 `fl.`), `folder-carry.ts`(`FolderCarrier`: 저장소마다 따로 따라 옮김), `gallery.ts`의 `carryFolderLooks` | 057, 064, 069, 074, 079 |
| 태그: 저장, 태그 휠, 태그 보기, 이름 바꾸기·합치기·지우기, 편집 중에 바뀐 태그 | `src/storage/metadata-store.ts`·`codec.ts`, `tags.ts`, `tag-index.ts`, `gallery.ts`의 `renderTagBar`, `renderTagView`~`undoTagEdit`, `showChangedTags` | 005, 009, 059, 078, 080 |
| 저장 공간: 한도 검사와 경고, 설정의 `저장 공간` 창과 정리 | `src/storage/quota.ts`(썸네일·폴더 색·폴더 꾸미기가 함께 쓰는 한도 검사, 경고와 창이 함께 쓰는 찬 정도 `fullness`), `metadata-store.ts`의 `usage`, `storage-space.ts`, `gallery.ts`의 `checkUsage`·`onStoreError`·`leftOf`·`cleanStorage` | 005, 078, 079, 080 |
| 썸네일: 정한 것(사진 > 주소 또는 글자·색), 미리보기(유튜브 영상 > 재생목록 > 웹), 대체 아트 | `src/storage/thumbnail-store.ts`, `photo-store.ts`, `youtube.ts`, `playlist-thumbnails.ts`, `web-previews.ts`, `preview-watch.ts`(화면 근처만), `request-limiter.ts`, `cache-writer.ts`, `gallery.ts`의 `holdPreviews`·`requestPreviewsNear`·`refreshThumbnails` | 020, 021, 061, 063, 076 |
| 끌어서 옮기기와 순서 | `drag.ts`(`nearestInRows`: 포인터가 있는 줄 둘레만 잼), `gallery.ts`의 `dropPlacement`·`dropTile` | 016, 018, 025, 059, 079 |
| `폴더로 옮기기` 창(빠른 추가의 작은 창도 같은 목록) | `move-picker.ts`의 `startFolderPicker` | 047, 078 |
| 키보드와 단축키 | `keyboard-nav.ts`, `shortcuts.ts`, `shortcuts-window.ts` | 032, 038, 046, 049 |
| 중복 정리 | `src/storage/url-key.ts`(같은 페이지로 보는 기준), `rail.ts`의 `duplicateGroups`·`keepOne`, `render.ts`의 `createGroupHeader`, `gallery.ts`의 `duplicateTiles`·`deleteDuplicates`·`changeTogether`(여러 북마크를 바꾸는 동안 다시 그리기 한 번) | 046, 062 |
| 되돌리기: 알림의 단추와 ⌘Z·Ctrl+Z | `undo.ts`(`UndoKeeper`: 마지막 일 하나, `TagsChanged`: 태그 편집기가 바꾼 것만), `shortcuts.ts`의 `isUndoKey`, `gallery.ts`의 `keepTagsBack`·`keepNameBack`·`restoreAll`·`moveBack`(그 뒤에 다시 옮겼는지는 `lastMoves`)·`undoTagEdit` | 046, 062, 078, 080 |
| 설정: 테마·배경·언어·단축키·백업·초기화·만든 이 | `palette.ts`, `theme.ts`, `backdrop.ts`(쉴 때 그림 멈춤 `restBackdrop`), `i18n.ts`(영어 날짜 형식 `localeFor`), `settings.ts`(이 PC의 화면 설정 표), `backup.ts`·`backup-window.ts`, `reset.ts` | 036, 041, 051, 053, 066, 073, 079 |
| 보고 있는 페이지에서: 빠른 북마크 추가, 화면을 썸네일로 | `src/background/menus.ts`·`quick-add.ts`·`capture.ts`·`badge.ts`, `quick-add.html`·`quick-add.ts` | 037, 078 |
| 처음 설치 환영, 업데이트 알림 | `src/background/welcome.ts`, `welcome.ts`, `src/storage/update-note.ts`, `gallery.ts`의 `sayUpdated` | 068, 072, 080, 084 |
| 미리보기를 켜기 전의 설명 창 | `index.html`의 `#previews-dialog`, `gallery.ts`의 `togglePreviews`·`askForPreviews` | 080, 084 |
| 빌드와 스토어 자료 | `scripts/build.mjs`, `scripts/shipped.mjs`(확장에 들지 않는 파일), `scripts/package.mjs`, `scripts/screenshots.mjs`, `src/icons/`, `docs/PUBLISH_GUIDE.md`, `docs/STORE.md` | 023, 071, 075, 076, 079 |

## 코드를 더할 때

- **화면 글:** `messages.ts`에 ko·en을 함께 넣고 `t()`로 씁니다. HTML에 박힌 글은 `data-i18n*` 열쇠를 답니다. 확장 이름·설명·툴바 글·단축키 이름은 `src/_locales/`이고, 우클릭 메뉴와 배지 글은 크롬 언어를 따릅니다.
- **이 PC에 기억하는 설정(localStorage):** `settings.ts`의 표에 한 줄을 더합니다(백업에 담는 것은 `SETTINGS`, 담지 않는 것은 `OTHER_KEYS`). 초기화와 백업은 이 표를 씁니다. 그 이름을 `messages.ts`의 `reset.settingsNote`(`index.html`에도 같은 글)와 `backup.settingsCount`에 넣습니다. 빠뜨리면 `tests/unit/settings.test.ts`가 실패합니다.
- **모양(CSS):** 새 규칙은 그 구역의 파일(`styles/`)에 넣습니다. 파일을 새로 만들면 `gallery.css`의 알맞은 자리에 `@import`를 더합니다(세기가 같은 규칙끼리는 뒤의 것이 이김). 빌드가 esbuild로 `dist/gallery/gallery.css` 한 파일로 합칩니다. 색은 `styles/tokens.css`에 두고, 대비는 `tests/unit/contrast.test.ts`·`palette.test.ts`가 그 파일을 읽어 확인합니다. 목록 전체에 묻는 `:has()`는 자식(`:has(> …)`)이 아니라 후손으로 묻습니다(`.cards:has(.tile--selected)`. 자식으로 물으면 타일을 그릴 때마다 목록을 다시 훑음).
- **`export`:** 다른 파일(`src`, `tests`, `scripts`)이 가져다 쓰는 이름에만 답니다. `import type`, `typeof import`, 브라우저 시험이 `installModule`로 읽는 이름도 씀으로 셉니다. 아직 이것을 확인하는 시험은 없습니다.
- **저장:** 태그는 고친 뒤 1~2초 모아서, 크기를 잰 다음 씁니다(`metadata-store.ts`). 페이지가 가려지면(`visibilitychange`) `flush`, 사라지면(`pagehide`) `saveNow`로 그 순간 씁니다. 저장이 실패하면 `onError`로 알리고 다음 저장을 예약합니다.
- **저장 형식:** 태그 문서는 버전(`v: 1`)을 검사하고, 모르는 버전이면 덮어쓰지 않고 저장을 멈춥니다. 형식을 바꿀 때는 옛 버전 PC와 옛 백업 파일을 함께 생각합니다.
- **저장하거나 바깥에 요청하는 것이 늘면:** `docs/PRIVACY.md`(쉬운 말로 짧게 씀, 082)와 그 시행일, `docs/STORE.md`의 권한별 사유, `README.md`의 표도 고칩니다. 앱 안의 글(환영 화면의 셋째 안내, 미리보기를 켜기 전의 설명 창)과 스토어의 짧은 설명은 방침이 약속한 것만 말합니다(084).
- **확장에 들지 않는 파일을 `src/`에 두면:** `scripts/shipped.mjs`의 `NOT_SHIPPED`에 더합니다. 배포 빌드의 파일 목록은 `tests/unit/release.test.ts`의 `SHIPPED`가 지킵니다.
- **북마크를 고치는 일:** 끝에 `undo.keep`(되돌리는 길)이나 `undo.forget`(되돌릴 수 없음)을 부릅니다. 부르지 않으면 ⌘Z가 그 앞의 일을 되돌립니다. 오래 걸리는 일(사진 저장)은 시작할 때 `undo.forget`을 부르고, 하지 못했으면 그것이 돌려준 함수를 불러 앞의 것을 다시 쥡니다.
- **목록을 다시 그리는 일:** 북마크·태그·꾸미기가 바뀌어 그리면 `render(true)`입니다(보던 줄이 제자리에 있음). 보기·정렬·검색을 바꿔 그리면 `render()`입니다. 다시 그리지 않고 타일의 태그나 썸네일만 바꿀 때는 먼저 `keepPlaces()`를 부르고, 바꾼 뒤에 그것이 돌려준 함수를 부릅니다.
- **북마크 트리:** 화면에 보일 것은 `chrome.bookmarks.getTree` 대신 `readBookmarkTree`로 읽고, 북마크바는 `bookmarkBar`로 찾습니다(첫 폴더가 아닐 수 있음).
- **배경 그림 위에 바로 놓는 단추:** 포커스 테두리에 바탕색 띠가 있어야 합니다. `styles/over-picture.css`의 목록에 그 자리를 더합니다(`home.spec.ts`가 `.home-main`의 것을 잼).
- **도구 줄(구역 제목 옆의 단추):** 단추를 더하거나 글을 늘리면 `styles/controls.css`에서 두 단추의 자리를 비워 두는 폭도 다시 정합니다. 검색하는 동안 두 단추가 생겨도 타일이 움직이지 않아야 합니다(`home.spec.ts`가 두 언어, 폭 20곳에서 봄).
- **설정에서 여는 창:** `palette.ts`의 두 목록(단추와 창)에 id를 더합니다. 설정을 닫고, 창이 닫힐 때 포커스를 설정 단추로 돌려줍니다.
- **배경:** `backdrop.ts`의 `BACKDROPS`에 한 줄을 더합니다. 이름은 글이 아니라 글의 열쇠로 둡니다(`theme-boot.ts`가 읽는 파일에서 `i18n.ts`를 가져오면 화면 글 표 전체가 딸려 들어감). 테마용은 `group: 'theme'`이고, 새 층이면 CSS `:root[data-backdrop-layer='…']` 규칙도 더합니다.
- **카드 편집 기능:** `inline-edit.ts`의 `lockCard`(편집 중 카드 잠금, 타일 밖에서 편집하면 `apart`)와 `gallery.ts`의 `openEditor`를 다시 씁니다. 006에서 다듬은 규칙(편집 중 누르기, 다른 카드로 옮기기, 입력기 조합)이 거기 있습니다.
- **쓰는 사람이 알아챌 변경:** `CHANGELOG.md` 맨 위의 `## 다음 버전`에 한 줄을 더합니다(없으면 만듦. 이미 올린 0.1.0에는 더하지 않음. 적는 법은 그 파일 첫머리).
- **시험:** 바뀐 부분의 시험만 돌리고 전체 `npm run check`는 병합 전에 한 번만 합니다(노트북 발열, 사용자 요청). 정식 트랙에서는 리뷰의 서브 에이전트가 돌리는 것이 그 한 번입니다. 문서 밖의 파일을 바꾼 push는 GitHub이 전체 확인을 돌립니다.

## 브라우저 시험에서 알아 둘 것

- 도움 함수는 `tests/e2e/fixtures.ts`에 있습니다. `installModule`은 소스 모듈을 서비스 워커나 페이지에 넣어 실제 크롬 API로 부르게 합니다. 보기 전환은 `chooseShow`로 고릅니다.
- 시험마다 브라우저를 새로 띄우고 하나씩 돕니다(약 0.8초씩 듦). 미리보기를 켠 상태는 `grantPreviews`로 만들고, 시험의 다른 route보다 먼저 부릅니다(나중에 더한 route가 먼저 잡힘).
- 환영 탭은 시험 전에 닫힙니다(`keepWelcome: true`면 남김). 독은 창 폭 1001px부터라, 독을 보는 시험은 창을 넓힙니다.
- 실제 툴바 아이콘·우클릭 메뉴·크롬 단축키·툴바 팝업은 Playwright로 누를 수 없어 워커의 함수를 직접 부릅니다(예: `quickAdd`).
- 시험용 Chromium에는 모바일 북마크(id 3)가 없어 기타 북마크(id 2)로 시험합니다.
- 앱이 늦게 쓰는 것(태그 1~2초 뒤, 미리보기 캐시 1초 뒤)은 기다리지 않습니다. 갤러리를 열기 전에 `page.clock.install()`을 하고 `passSaveDelay`로 시계를 앞당깁니다. 쓰지 않는 것을 볼 때는 앞당긴 뒤 실제로 잠깐(0.3초) 기다립니다.
- 다시 그리기를 기다릴 때는 고정 대기 대신 `redrawnSince`를 씁니다. 북마크 수천 개를 그리는 시간은 `THOUSANDS_MS`(GitHub에서는 더 김)만큼 기다립니다.
- 글자 대비는 `contrastOver`에 `HARDEST_PIXEL`(테마마다 배경 그림에서 가장 읽기 어려운 픽셀)을 줘서 잽니다(`'ring'`을 주면 포커스 테두리). 배경색과 한 색 그라데이션만 세고, 글자 그림자·투명도·필터·그림은 세지 않으며, 배경은 그 픽셀 하나로 봅니다. 그리는 것을 대신하지 않으니 화면도 찍어 봅니다.
- 새로 설치한 시험용 크롬은 갤러리 키를 맥에서 ⌥⇧B, 리눅스·윈도에서 Alt+Shift+G로 줍니다(`shortcuts.spec.ts`가 봄). 키가 없으면 '키를 정하라'는 알림이 시험이 누르는 자리를 가립니다.
- 페이지의 언어는 `locale: 'ko-KR'`로 정해지지만, 크롬 자신의 언어(서비스 워커의 우클릭 메뉴·툴바 글)는 `--lang`이 아니라 맥에서는 시스템 설정, 리눅스에서는 `LANGUAGE`를 따릅니다.
- GitHub에서만 실패한 시험을 한 번 더 하고, 시간제한을 늘리고, 실패한 화면을 남깁니다(`playwright.config.ts`). 그곳의 한글 글꼴은 나눔고딕이라 글자 폭이 맥과 조금 다릅니다.

## 남은 일

- 웹스토어의 상태와 다음 업데이트에 넣을 것은 `docs/ROADMAP.md` 맨 위에 있습니다. 대시보드에서 하는 일(제출, 공개)은 사용자가 합니다(`docs/PUBLISH_GUIDE.md`).
- 078(보기 전환·태그 보기·빠른 추가)은 사용자가 써 본 뒤 피드백으로 더 정합니다. 폴더 자체의 태그도 그때 정합니다.
- 그 밖은 `docs/ROADMAP.md`.

## 알려진 함정

- **자동으로 확인하지 못한 것:** 실제 툴바 아이콘·단축키 누름, 실제 우클릭 메뉴와 툴바 팝업, 실제 한글 입력기 조합(흉내 낸 이벤트로만 시험), 두 PC 사이의 실제 동기화, 화면 낭독기, 실제 윈도 고대비 모드(Playwright의 흉내로만), 크롬 116~119에서의 아이콘 모양, 북마크바가 정말 둘인 크롬(시험은 트리를 흉내 냄), 스토어가 실제로 업데이트했을 때의 알림.
- **두 곳에서 함께 저장하면:** 태그를 `set`으로 보낸 뒤 그 알림이 오기 전에 다른 PC나 다른 페이지가 저장하면 나중에 쓴 문서만 남습니다(storage.sync에 트랜잭션이 없음). 크기를 재는 동안 온 저장은 먼저 읽고 씁니다(`metadata-store.ts`의 `seenChanges`).
- **페이지가 사라지는 순간의 저장:** 갤러리 탭과 빠른 추가의 작은 창은 `saveNow`로 크기를 재지 않고 바로 씁니다. 공간이 모자라 storage.sync가 거절하면 알릴 페이지가 없어 그 편집은 남지 않습니다. 다른 곳의 저장을 아직 읽지 못했을 때도 덮어쓰지 않으려고 쓰지 않습니다.
- **남는 데이터:** 북마크를 지워도 그 주소의 태그·썸네일은 `storage.sync`에 남고, 설정의 `저장 공간`에서 정리를 눌러야 지워집니다. 정리는 이 PC의 크롬에 없는 것을 지우므로, 북마크 동기화가 늦은 PC에서 누르면 다른 PC에만 있는 북마크의 것도 지웁니다(물을 때 그렇게 알림).
- **크롬OS:** 바로 북마크의 키(Alt+Shift+K)와 갤러리의 키(Alt+Shift+G)를 실제 크롬OS에서 눌러 보지 않았습니다.
- **관리자가 관리하는 북마크:** 바꾸는 단추를 빼 두었지만 시험하지 않았습니다(사용자가 개인 PC로 한정).
- **시안 문서:** `design/console-ui/`의 기본값 표시(D)는 지금 화면(B)과 다릅니다. 사용자 지시로 고치지 않습니다.
