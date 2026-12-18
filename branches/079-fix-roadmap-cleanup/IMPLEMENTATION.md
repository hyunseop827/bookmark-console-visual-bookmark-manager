# 079 IMPLEMENTATION

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `.github/workflows/check.yml` | 생성 | 문서만 바꾼 것이 아닌 push마다와 손으로: Ubuntu 24.04·Node 26에서 `npm ci`, 크롬과 그 라이브러리, NanumGothic, `LANGUAGE: ko`, `npm run check`. 같은 브랜치의 새 push가 앞 실행을 멈춤, 권한 `contents: read`, 실패한 시험의 화면을 7일 보관, 문서 빼기를 `paths`로 하고 버전 시험이 읽는 `CHANGELOG.md`는 다시 넣음(리뷰 1차) | R6, R26 |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 지금 코드에 맞춤(저장 열쇠 전부, 90%에 이르면 경고, 권한, 배경 쉬기와 접근성), 17절에 GitHub 확인·스타일 부분·zip에 들지 않는 파일, 작업 번호와 금방 틀리는 시험 수를 뺌, `quickAddChoice`와 GitHub 확인의 CHANGELOG 예외(리뷰 1차), `quickAddChoice`에 고른 시각(리뷰 2차) | R25, R4, R6 |
| `CHANGELOG.md` | 생성 | 쓰는 사람이 알아챌 변경만, 적는 법, 0.1.0(아직 올리지 않음)에 든 것과 올리기 전에 고친 것 | R26 |
| `README.md` | 수정 | 한국어·영어 부분에 CHANGELOG를 가리키는 줄, 저장 표의 바로 북마크 기본 폴더에 그때 고른 북마크(리뷰 1차)와 고른 시각(리뷰 2차) | R26, R4 |
| `branches/079-fix-roadmap-cleanup/DESIGN.md` | 생성 | 이 작업의 설계 | - |
| `branches/079-fix-roadmap-cleanup/FIXES.md` | 생성 | 리뷰 ISSUE의 고침 | - |
| `branches/079-fix-roadmap-cleanup/IMPLEMENTATION.md` | 생성 | 이 문서 | - |
| `branches/079-fix-roadmap-cleanup/ISSUES.md` | 생성 | 리뷰가 낸 ISSUE | - |
| `branches/079-fix-roadmap-cleanup/REVIEW.md` | 생성 | 리뷰 기록 | - |
| `docs/DECISIONS.md` | 수정 | 맨 앞에 차례 표와 '나중에 바뀐 것' 칸, 철회한 것을 맨 끝 절로, 079 절(남긴 것, 저장 고침, 작은 창의 폴더, 한도 검사와 설정 표, 검색·끌기 잰 값, 대비 예외, 강제 색, 움직임 줄이기, 배경 쉬기, 언어, 보안에서 하지 않은 것의 이유, CSS 나누기, export 규칙, 개발 흐름, 버전과 문서의 몫), 작은 창의 기본 폴더를 워커가 씀, 끌기에서 재는 수(리뷰 1차), 작은 창의 기록은 마지막 고른 것만 1분 동안, 끌기는 많아야 다섯 줄(리뷰 2차), 미끄러지는 동안은 많아야 일곱 줄(리뷰 3차) | R18, R25, R4, R16 |
| `docs/HANDOFF.md` | 수정 | 지난 기록 대신 화면과 코드의 지도, 새 코드를 넣을 때 지킬 것, 브라우저 시험 메모, 남은 일 가리킴, 함정 | R25 |
| `docs/PRIVACY.md` | 수정 | 저장하는 것에 작은 창이 마지막으로 고른 북마크(리뷰 1차)와 고른 시각(리뷰 2차), 시행일 2026-12-18(한국어·영어)(리뷰 1차) | R4 |
| `docs/PUBLISH_GUIDE.md` | 수정 | 등록 순서는 여기에만, 버전은 manifest에만, 방침 주소, 첫 출시와 업데이트의 CHANGELOG 단계 | R25, R26 |
| `docs/ROADMAP.md` | 수정 | 079에서 끝낸 것 `[x]`(079), 일부만 한 것을 나눔, 이 작업에서 찾고 고치지 않은 것, 열린 줄의 근거를 줄 번호 대신 파일·함수 이름으로 | R28 |
| `docs/STORE.md` | 수정 | 붙여 넣을 글만 남기고 제출 순서를 뺌, 이름을 바꿀 때의 점검표를 끝 절로(실제로 이름이 든 파일로 고침) | R25 |
| `package-lock.json` | 수정 | `version` 두 줄 지움 | R26 |
| `package.json` | 수정 | `version` 지움 | R26 |
| `playwright.config.ts` | 수정 | CI에서만: 다시 해 보기 1번, 시험 90초·기다리기 15초, 실패한 화면 저장, `forbidOnly` | R6 |
| `scripts/build.mjs` | 수정 | `gallery/gallery.css`를 esbuild 입구로 더해 부분을 한 파일로 이음, `.css`는 복사하지 않음, 넣지 않을 파일은 `shipped()` | R19, R23 |
| `scripts/package.mjs` | 수정 | zip에도 `shipped()`: `dist/`에 남은 숨김 파일과 `icon-small.svg`를 뺌 | R23 |
| `scripts/shipped.mjs` | 생성 | `shipped(name)`: 숨김 파일·폴더도, `NOT_SHIPPED`(`icons/icon-small.svg`)도 아니면 참 | R23 |
| `src/background.ts` | 수정 | `runtime.onStartup`에서도 메뉴를 다시 만듦, `bookmarks.onMoved`에서 `keepChosenFolder`(리뷰 1차) | R17, R4 |
| `src/background/badge.ts` | 수정 | export 떼기 | R22 |
| `src/background/capture.ts` | 수정 | export 떼기 | R22 |
| `src/background/menus.ts` | 수정 | `make()`: 크롬이 남긴 같은 id의 항목은 지금의 이름·설정으로 고침. export 떼기 | R17, R22 |
| `src/background/quick-add.ts` | 수정 | export 떼기, `keepChosenFolder`: 적힌 북마크가 적힌 폴더로 옮겨졌을 때만(리뷰 1차), 고른 지 1분 안일 때만(`CHOICE_MS`, 리뷰 2차) 기본 폴더를 씀 | R22, R4 |
| `src/background/welcome.ts` | 수정 | export 떼기 | R22 |
| `src/gallery/backdrop.ts` | 수정 | `restBackdrop`: 창이 뒤에 있거나, 대화상자가 떠 있거나, 10초 동안 쓰지 않으면 `.backdrop`에 `data-still`. 타이머 하나, 움직임은 시각만 적음. 주석, export 떼기, 주석이 `styles/base.css`를 가리킴(리뷰 1차) | R15, R22, R24 |
| `src/gallery/backup-window.ts` | 수정 | 512MB가 넘는 파일은 읽지 않고 `backup.tooBig`. export 떼기 | R18, R22 |
| `src/gallery/backup.ts` | 수정 | 이 PC의 화면 설정을 `settings.ts`의 표로 읽고 씀, 한도는 `quota.ts`. export 떼기 | R10, R11, R22 |
| `src/gallery/cache-writer.ts` | 수정 | export 떼기 | R22 |
| `src/gallery/dock.ts` | 수정 | `draw()`: 고른 타일이 숨었거나 보일 것이 없으면 `tile--selected`를 뗌. export 떼기, 주석이 숨기는 규칙이 있는 `styles/tiles.css`를 가리킴(리뷰 1·2차) | R9, R22, R24 |
| `src/gallery/drag.ts` | 수정 | `nearestInRows`(줄을 반씩 나눠 찾고 그 둘레만, 60px 여유, 마지막 줄 아래는 -1), `slide()`는 화면과 위아래 200px만 재고 닫힌 창은 건너뜀, 놓을 자리 표시 하나를 다시 씀. export 떼기 | R16, R22 |
| `src/gallery/folder-carry.ts` | 생성 | 폴더의 색·글자·모양을 이름 바꾸기·옮기기에 따라 옮기는 `FolderCarrier`를 gallery.ts에서 그대로 옮김 | R8 |
| `src/gallery/folder-colors.ts` | 수정 | 폴더 열쇠 모양 `FOLDER_KEY`(설정 표가 폴더 보기의 열쇠를 가려낼 때 씀) | R11 |
| `src/gallery/folder-shape.ts` | 수정 | 주석이 `styles/icons.css`를 가리킴(리뷰 1차) | R24 |
| `src/gallery/folder-window.ts` | 수정 | 시험에서만 쓰던 `toggleMaximized` 멤버 지움, export 떼기 | R22 |
| `src/gallery/folder-windows.ts` | 수정 | 밖에서 쓰지 않는 `lower` 멤버 지움(안에서는 그대로), export 떼기, 주석이 `styles/folder-window.css`·`top-bar.css`를 가리킴(리뷰 1차) | R22, R24 |
| `src/gallery/gallery.css` | 수정 | 29개 `@import`만 남김. 079에서 바꾼 규칙(대비, 강제 색, 움직임 줄이기, 배경 쉬기, 검색의 `:has`)은 옮긴 부분에, 지운 변수·class·동기화 표시는 나누기 전에 지움 | R12-R15, R9, R19-R21 |
| `src/gallery/gallery.ts` | 수정 | `pagehide`에서 `tagEditor.field.keepTyped()`와 `store.saveNow()`(R1), 열린 태그 편집기가 다른 곳에서 바뀐 태그를 보임(`onTagsChanged`), 같은 이름 바꾸기의 `tagView.respelled`(R2), 되돌릴 것 없음과 `keepTagFocus`(R3), `checkUsage`가 크기를 읽지 못해도 오류를 남기지 않음(R5), 검색이 찾을 글자를 한 번 만들고 자리가 바뀐 것만 옮김(`searchTexts`, `orderResults`, `putInPlaceOf`, `holdPage`, R9), 폴더 값 옮기기와 설정 열쇠를 다른 파일로(R8, R11), 배경 쉬기 연결(R15), 주석, 주석 넷이 나눈 스타일 파일을 가리킴(리뷰 1차, 하나는 2차에 `styles/tag-view.css`로) | R1-R3, R5, R8, R9, R11, R15, R24 |
| `src/gallery/i18n.ts` | 수정 | `localeFor`(영어는 크롬의 영어, 읽지 못하면 en-US), `locale()`이 그것을 씀, 시험에서만 쓰던 `lang()` 지움, `setLang` 주석, export 떼기 | R17, R22, R24 |
| `src/gallery/index.html` | 수정 | '동기화됨'과 그 id 지움('저장 확인 필요'만), 아무도 읽지 않는 class 셋 지움 | R20, R21 |
| `src/gallery/inline-edit.ts` | 수정 | export 떼기 | R22 |
| `src/gallery/keyboard-nav.ts` | 수정 | 카테고리 대신 태그로 주석 고침 | R24 |
| `src/gallery/messages.ts` | 수정 | `tagView.respelled`, `tagView.undoNothing`, `backup.tooBig` 더함, `sync.ok` 지움, `fixed.move`를 '타일·태그 사이 옮기기'로, 주석 | R2, R3, R18, R20, R24 |
| `src/gallery/move-picker.ts` | 수정 | export 떼기, `QUICK_ADD_CHOICE_KEY`(리뷰 1차, 2차에 고른 시각) | R22, R4 |
| `src/gallery/palette.ts` | 수정 | 설정 패널의 언어와 창을 여는 줄을 적은 주석 | R24 |
| `src/gallery/photo-store.ts` | 수정 | export 떼기 | R22 |
| `src/gallery/preview-watch.ts` | 수정 | 검색 순서로 옮겨진 타일의 주석, export 떼기 | R9, R22 |
| `src/gallery/quick-add.html` | 수정 | 아무도 읽지 않는 class 지움 | R21 |
| `src/gallery/quick-add.ts` | 수정 | `moveTo`가 최근 폴더를 옮기기와 같은 차례에 쓰고(`keepRecent`), 실패하면 마지막 고른 것일 때만 앞의 것으로(`choices`, `settledRecent`). 기본 폴더는 옮기기 전에 `quickAddChoice`를 적어 워커가 쓰게 하고, 이미 그 폴더에 있으면 바로 씀(리뷰 1차, 앞에는 창이 써서 그 순간 닫히면 실패를 되돌리지 못함). 가는 곳은 `lastMove`로 기억해, 거절된 폴더를 답 전에 다시 눌러도 같은 답을 기다림. 기록에 고른 시각을 넣고(`choiceOf`), 이미 그 폴더일 때도 기록을 바꾸며, 마지막 고른 것의 옮기기가 실패하면 기록을 지움(리뷰 2차) | R4 |
| `src/gallery/rail.ts` | 수정 | 시험에서만 쓰던 `duplicatesOf` 지움, export 떼기 | R22 |
| `src/gallery/render.ts` | 수정 | 아무도 읽지 않는 폴더 카드의 `data-color` 지움, 주석(폴더 설정, 모양이 없으면 기본, 미리보기 수), export 떼기, 주석 넷이 나눈 스타일 파일을 가리킴(리뷰 1차) | R21, R22, R24 |
| `src/gallery/reset.ts` | 수정 | 화면 설정 열쇠를 `settings.ts`의 표에서 | R11 |
| `src/gallery/search.ts` | 수정 | `searchTextOf`, 점수를 한 번에 매기는 `ranked`, export 떼기 | R9, R22 |
| `src/gallery/settings.ts` | 생성 | 이 PC의 화면 설정 열쇠 표 `SETTINGS`·`OTHER_KEYS`(초기화·백업 여부) | R11 |
| `src/gallery/shortcuts-window.ts` | 수정 | export 떼기 | R22 |
| `src/gallery/shortcuts.ts` | 수정 | `SHORTCUT_HINT_KEY`(설정 표가 씀), 머리 주석, export 떼기 | R11, R22, R24 |
| `src/gallery/start-failure.ts` | 수정 | 아무도 읽지 않는 class 둘 지움 | R21 |
| `src/gallery/styles/tokens.css` | 생성 | 색과 크기 변수(079: `--text-faint`, `--accent-ink`, 다크의 `--header-bg`, `--warning-text`, 지운 변수 빼고), 주석 | R12, R19, R21, R24 |
| `src/gallery/styles/base.css` | 생성 | 바탕과 배경 그림(079: 안내 글자 색, 배경 멈춤 `data-still`) | R12, R15, R19 |
| `src/gallery/styles/settings.css` | 생성 | 설정 패널, 주석 | R19, R24 |
| `src/gallery/styles/icons.css` | 생성 | 아이콘 | R19 |
| `src/gallery/styles/top-bar.css` | 생성 | 상단 바와 검색창(079: '저장 확인 필요' 글자 색, 다크의 검색창 포커스), 주석 | R12, R19, R20, R24 |
| `src/gallery/styles/controls.css` | 생성 | 단추와 고르기 | R19 |
| `src/gallery/styles/messages.css` | 생성 | 알림과 경고(079: 경고 줄의 속이 찬 바탕, 오류 알림의 되돌리기) | R12, R19 |
| `src/gallery/styles/rail.css` | 생성 | 태그 레일(079: 불투명한 태그, 눌린 태그 600) | R12, R19 |
| `src/gallery/styles/home.css` | 생성 | 홈과 구역 머리 | R19 |
| `src/gallery/styles/tag-view.css` | 생성 | 태그 보기(079: 열린 태그의 개수 색, 지우기 단추 가리킴) | R12, R19 |
| `src/gallery/styles/dock.css` | 생성 | 독과 고른 타일(079: `.cards:has(.tile--selected)`, `--accent-ink`), 주석 | R9, R12, R19, R24 |
| `src/gallery/styles/tiles.css` | 생성 | 타일, 주석 | R19, R24 |
| `src/gallery/styles/folder-tiles.css` | 생성 | 폴더 타일과 모양, 주석 | R19, R24 |
| `src/gallery/styles/tile-text.css` | 생성 | 타일 글자(079: `--accent-ink`) | R12, R19 |
| `src/gallery/styles/thumbnail-editor.css` | 생성 | 썸네일 편집기, 주석 | R19, R24 |
| `src/gallery/styles/fields.css` | 생성 | 이름·태그 칸(079: `--accent-ink`) | R12, R19 |
| `src/gallery/styles/dragging.css` | 생성 | 끌기 | R19 |
| `src/gallery/styles/folder-window.css` | 생성 | 폴더 창 | R19 |
| `src/gallery/styles/shortcuts.css` | 생성 | 단축키 창, 주석 | R19, R24 |
| `src/gallery/styles/dialogs.css` | 생성 | 확인 창 | R19 |
| `src/gallery/styles/welcome.css` | 생성 | 환영 창(079: `--accent-ink`) | R12, R19 |
| `src/gallery/styles/folder-name.css` | 생성 | 폴더 이름 칸 | R19 |
| `src/gallery/styles/views.css` | 생성 | 보기(079: 목록에서 가리킨 줄) | R12, R19 |
| `src/gallery/styles/motion.css` | 생성 | 움직임(079: 움직임 줄이기는 모든 요소에 한 규칙) | R14, R19 |
| `src/gallery/styles/over-picture.css` | 생성 | 그림 위의 글자(079: 본문 색, 다크의 구역 도구와 열린 태그 개수) | R12, R19 |
| `src/gallery/styles/move.css` | 생성 | 옮기기 창(079: `--accent-ink`) | R12, R19 |
| `src/gallery/styles/start-failure.css` | 생성 | 시작 실패 화면 | R19 |
| `src/gallery/styles/quick-add.css` | 생성 | 작은 창 | R19 |
| `src/gallery/styles/forced-colors.css` | 생성 | 강제 색 모드(079에 새로: 속이 찬 바탕, 시스템 색 아이콘, Highlight로 고른 것·놓을 자리, 가리킨 보기·미리보기 단추, 환영 점) | R13, R19 |
| `src/gallery/tag-editor.ts` | 수정 | `keepTyped()`(닫지 않고 친 글자를 태그로, R1), `show()`가 같은 태그면 칩 표시를 그대로 둠. 머리 주석, export 떼기 | R1, R22, R24 |
| `src/gallery/tags.ts` | 수정 | 시험에서만 쓰던 `parseTagInput` 지움, export 떼기 | R22 |
| `src/gallery/theme.ts` | 수정 | export 떼기 | R22 |
| `src/gallery/thumbnail-editor.ts` | 수정 | 아무도 읽지 않는 class 지움, 주석, export 떼기, 주석 둘이 `styles/thumbnail-editor.css`를 가리킴(리뷰 1차) | R21, R22, R24 |
| `src/gallery/view.ts` | 수정 | body의 `data-view` 지움, 주석 | R22, R24 |
| `src/gallery/web-previews.ts` | 수정 | export 떼기 | R22 |
| `src/gallery/welcome.ts` | 수정 | 아무도 읽지 않는 class 지움, export 떼기 | R21, R22 |
| `src/gallery/youtube.ts` | 수정 | export 떼기 | R22 |
| `src/storage/codec.ts` | 수정 | export 떼기 | R22 |
| `src/storage/folder-color-store.ts` | 수정 | 한도는 `quota.ts`, 폴더 값 옮기기는 `folder-carry.ts`로, 시험에서만 쓰던 `parseFolderColors` 지움, export 떼기 | R8, R10, R22 |
| `src/storage/folder-look-store.ts` | 수정 | 한도는 `quota.ts`, 옮기기는 `folder-carry.ts`로, `move()` 주석을 제자리로, export 떼기 | R8, R10, R22, R24 |
| `src/storage/metadata-store.ts` | 수정 | `enqueueSave`가 거절을 잡아 'write' 오류로 알리고 다음 저장을 예약, `flush()`는 그대로 거절(R5), `saveNow`의 설명에 갤러리 탭도(R1), 시험에서만 쓰던 `allTags` 지움, export 떼기 | R1, R5, R22 |
| `src/storage/quota.ts` | 생성 | `fitsInSync`(한 항목 8KB, 전체 크기, 항목 수에 태그 몫 `TAG_ITEMS_RESERVED` 16) | R10 |
| `src/storage/thumbnail-store.ts` | 수정 | 한도는 `quota.ts`, export 떼기 | R10, R22 |
| `src/storage/url-key.ts` | 수정 | 시험에서만 쓰던 `KEY_LENGTH` 지움 | R22 |
| `tests/e2e/backdrop.spec.ts` | 수정 | 10초 쉬기와 다시 움직이기, 창이 떠 있을 때 | R15 |
| `tests/e2e/backup.spec.ts` | 수정 | 지운 이름 대신 | R22 |
| `tests/e2e/boot.spec.ts` | 수정 | 시작 알림을 페이지 시계로, 사진 알림이 다시 뜨지 않는지 한 번에 읽음 | R7 |
| `tests/e2e/capture.spec.ts` | 수정 | 배지 시간은 단위 시험으로, 메뉴는 생길 때까지 기다림 | R8, R17 |
| `tests/e2e/cards.spec.ts` | 수정 | 시간 상한을 CI에서 늘어나는 `THOUSANDS_MS`로 | R6 |
| `tests/e2e/dock-editors.spec.ts` | 수정 | 지운 이름 대신 | R22 |
| `tests/e2e/drag-sort.spec.ts` | 수정 | 고정 대기를 조건 대기로 | R7 |
| `tests/e2e/duplicates.spec.ts` | 수정 | 고정 대기를 조건 대기로, 오류 알림 되돌리기의 대비 4.5:1 | R7, R12 |
| `tests/e2e/edit-flow.spec.ts` | 수정 | 저장 지연을 페이지 시계로 | R7 |
| `tests/e2e/find-sort.spec.ts` | 수정 | 검색 순서·숨은 타일·검색 중 이름 바꾸기·스크롤 고정 | R9 |
| `tests/e2e/fixtures.ts` | 수정 | CI에서 늘어나는 시간 상한 `THOUSANDS_MS`, 맥 밖의 키 대역 `giveOpenKey`, `passSaveDelay`·`redrawnSince`·`answerFirstTree`·`letDeletesGo`·`holdSaves`·`settled`, `--lang` 설명, `HARDEST_PIXEL`·`contrastOver`(한 가지 색의 층 포함) | R6, R7, R12 |
| `tests/e2e/folder-looks.spec.ts` | 수정 | 폴더 값 옮기기는 단위 시험으로, 색을 저장하지 못한 글자·색이 글자를 되돌리고 다시 그려도 그대로인지 | R8 |
| `tests/e2e/folders.spec.ts` | 수정 | 고정 대기를 조건 대기로 | R7 |
| `tests/e2e/home.spec.ts` | 수정 | '저장 확인 필요'만, 대비·강제 색·움직임 줄이기, 고른 타일을 포커스를 뗀 채 확인, 가리킨 단추와 환영 점, 검색이 숨긴 고른 타일 | R9, R12-R14, R20 |
| `tests/e2e/language.spec.ts` | 수정 | '동기화됨' 대신 | R20 |
| `tests/e2e/quick-add.spec.ts` | 수정 | 고르자마자 닫기, 옮기기 실패, 거절된 폴더 두 번 누르기, 메뉴를 기다림, 지운 폴더를 누르고 같은 차례에 닫아도 앞의 기본 폴더, 기본 폴더는 워커가 쓰므로 기다려 읽음(리뷰 1차), 실패하면 기록이 지워짐, 작은 창에서 고른 뒤 다른 북마크의 창에서 지금 폴더를 누르고 처음 북마크를 창 밖에서 옮겨도 기본 폴더 그대로(리뷰 2차) | R4, R17 |
| `tests/e2e/redraw.spec.ts` | 수정 | 북마크를 한꺼번에 만들고 다시 그린 것을 기다림 | R7 |
| `tests/e2e/rename.spec.ts` | 수정 | 고정 대기를 조건 대기로 | R7 |
| `tests/e2e/reset.spec.ts` | 수정 | 지운 이름 대신 | R22 |
| `tests/e2e/shortcuts.spec.ts` | 수정 | 맥 밖에서는 대역 키라는 주석, 지운 이름 대신 | R6, R22 |
| `tests/e2e/show-switch.spec.ts` | 수정 | 시간 상한을 `THOUSANDS_MS`로 | R6 |
| `tests/e2e/tag-view.spec.ts` | 수정 | 철자 맞추기(이름 창이 열린 뒤에 Enter), 되돌릴 것 없음과 포커스(태그 밖, 읽지 못함), 다크 그림 위 도구·개수의 대비, 페이지 시계, 시간 상한을 `THOUSANDS_MS`로 | R2, R3, R6, R7, R12 |
| `tests/e2e/tags.spec.ts` | 수정 | 닫는 순간의 저장, 열린 편집기가 바뀐 태그를 보임, 크기를 읽지 못할 때, 말풍선을 한 번에 확인, 예전 규칙 태그를 저장소에서 읽음, 페이지 시계, '저장 확인 필요' | R1, R5, R7, R20 |
| `tests/e2e/top-bar.spec.ts` | 수정 | '동기화됨' 대신 | R20 |
| `tests/e2e/views.spec.ts` | 수정 | body `data-view` 대신 목록의 것 | R22 |
| `tests/e2e/web-previews.spec.ts` | 수정 | 캐시 지연을 페이지 시계로, 고정 대기를 조건 대기로 | R7 |
| `tests/e2e/window-dock.spec.ts` | 수정 | 지운 class 대신 | R21 |
| `tests/e2e/youtube.spec.ts` | 수정 | 저장 지연을 페이지 시계로 | R7 |
| `tests/unit/backdrop.test.ts` | 수정 | 배경 쉬기, 움직이는 동안 `setTimeout`을 다시 부르지 않음 | R15 |
| `tests/unit/background.test.ts` | 생성 | 서비스 워커를 불러오면 아무것도 만들지 않고, `onStartup`·`onInstalled`에서 메뉴 넷을 다시 만듦, `bookmarks.onMoved`가 적힌 북마크·폴더일 때만 기본 폴더를 씀(리뷰 1차, 2차에 기록에 고른 시각) | R17, R4 |
| `tests/unit/badge.test.ts` | 생성 | 배지가 남는 시간 | R8 |
| `tests/unit/contrast.test.ts` | 생성 | `styles/tokens.css`의 색으로 두 테마의 작은 글자 대비(그림의 밝은 점, 유리 층, 경고색 위 단추), 주석이 `styles/over-picture.css`를 가리킴(리뷰 1차) | R12, R24 |
| `tests/unit/folder-carry.test.ts` | 생성 | 폴더 값 옮기기 | R8 |
| `tests/unit/folder-colors.test.ts` | 수정 | 쿼터 밖 이유로 거절된 색 저장, 지운 이름 대신 | R8, R22 |
| `tests/unit/folder-look-store.test.ts` | 수정 | `quota.ts`로 | R10 |
| `tests/unit/i18n.test.ts` | 수정 | `localeFor`, 크롬이 영국 영어일 때의 `locale()`, 지운 `lang` 대신 | R17, R22 |
| `tests/unit/manifest.test.ts` | 수정 | 버전은 manifest에만 있고 CHANGELOG의 맨 위 버전과 같음 | R26 |
| `tests/unit/metadata-store.test.ts` | 수정 | 크기 재기·읽기 실패 뒤에도 저장이 이어짐, 지운 이름 대신 | R5, R22 |
| `tests/unit/palette.test.ts` | 수정 | `styles/tokens.css`를 읽음 | R19 |
| `tests/unit/quick-add.test.ts` | 수정 | 메뉴를 두 번 만들어도 항목이 고쳐짐, `keepChosenFolder`의 다른 북마크·폴더·모양이 다른 기록(리뷰 1차), 1분 지난 기록과 시각이 없거나 숫자가 아닌 기록(리뷰 2차) | R17, R4 |
| `tests/unit/rail.test.ts` | 수정 | 지운 `duplicatesOf`의 시험 지움 | R22 |
| `tests/unit/release.test.ts` | 수정 | 배포 빌드의 파일 목록 `SHIPPED`(20개), 숨김 파일을 심은 빌드의 zip, 개발 빌드의 `gallery.css.map` | R19, R23 |
| `tests/unit/search.test.ts` | 수정 | 검색 순위(`ranked`)와 찾을 글자 | R8, R9 |
| `tests/unit/settings.test.ts` | 생성 | 표에 없는 설정 열쇠를 찾음, `src` 아래 모든 .ts, `gallery.` 뒤 `-`·`.`, 조각으로 이어 붙인 열쇠가 없는지(리뷰 1차), 열쇠는 닫는 따옴표까지, 홀로 둔 'gallery'는 data-front 하나뿐(리뷰 2차), 닫는 따옴표는 여는 것과 같은 것(리뷰 3차) | R11 |
| `tests/unit/sort.test.ts` | 수정 | `nearestInRows`가 전체 찾기와 같고, 3,000개에서 한 줄 7개면 50개 미만, 28개면 160개 미만을 잼(리뷰 1차에 28개를 더함, 2차에 폴더 창의 작은 타일 150x140과 마지막 칸 오른쪽 빈 곳의 끝까지). 칸이 옮겨진 뒤 미끄러지는 동안(실제 slide처럼 칸 사이 타일을 앞 칸과 지금 칸 사이에 둠) 가까운 타일만큼 가깝고 70개·220개 미만(리뷰 3차) | R16 |
| `tests/unit/tags.test.ts` | 수정 | 지운 `parseTagInput` 대신 | R22 |
| `tests/unit/thumbnail-store.test.ts` | 수정 | `quota.ts`로 | R10 |
| `tests/unit/url-key.test.ts` | 수정 | 지운 `KEY_LENGTH` 대신 | R22 |

## 설계와 달라진 점

화면에 보이는 것은 DESIGN.md '설계와 이유'의 해당 절에 '(구현에서 정함)'으로 이유와 함께 더했다.

- 자체 리뷰를 두 번 했다(읽기만 하는 리뷰어와 각 발견을 반박해 보는 확인자). 확인된 것은 모두 고쳤다:
  - 저장 고침: 거절된 폴더를 답 전에 다시 누르기(R4), 열린 태그 편집기가 다른 곳에서 바뀐 태그를 덮어쓰기(R1), 되돌릴 것이 없을 때 포커스가 body로 가기(R3), 크기를 읽지 못할 때 잡히지 않은 오류(R5), 검색이 숨긴 고른 타일 때문에 결과가 옅어진 채 남기(R9), 고치다 빠진 글자·색 시험, zip에 숨김 파일.
  - 화면: 다크 그림 위의 구역 도구와 열린 태그 개수, 오류 알림의 되돌리기(R12), 강제 색 모드의 가리킨 단추와 환영 점(R13).
  - 시험이 지키지 못하던 것: 고른 타일의 강제 색 표시, 배경 쉬기의 타이머, 영국 영어의 `locale()`, `onStartup`의 메뉴, 이미 있는 태그의 말풍선, 사진 알림이 다시 뜨지 않음, 예전 규칙 태그의 저장.
- R16의 완료 조건을 고쳤다: 처음에는 '이벤트마다 60개 미만'이라 적었는데, 한 번 끌기 이벤트에 자리 찾기가 두 번 돌 수 있고 미끄러질 때는 화면 둘레를 잰다. 잰 것에 맞게 '한 번 찾을 때 60개 미만, 미끄러질 때는 화면과 위아래 200px'로 했다. 성능은 그대로다(재는 수가 화면 크기에 묶임).
- R12: 구역 도구의 바탕은 리뷰가 제안한 `--panel-bg` 대신 타일과 같은 `--tile-bg`로 했다(11.7:1로 넉넉하고, 옆의 타일보다 무거워 보이지 않음). 오류 알림 되돌리기의 테두리 색도 바꿨다(강조색 테두리는 경고색 위에서 1.1:1이라 포커스가 보이지 않음). 예외에 레일의 ‹ › 단추를 더했다.
- R19: esbuild가 주석을 빼고 따옴표·빈칸을 다시 써, 빌드한 시트는 139,857 → 106,671바이트다. 크롬에서 두 시트는 같은 743 규칙, 같은 7,430 값으로 읽힌다. 나누기 커밋(861df88)은 옮기기만 하고, 나누면서 틀린 '아래'·'위' 같은 주석은 다음 커밋(f82f493)에서 고쳤다.
- R22: 계획의 약 70개 대신 다시 세어 84개다. 그 뒤 쓰이게 된 `BADGE_MS`·`SettingsEntry`는 남기고, 079에 새로 생긴 `CarriedStore`·`MeasuredArea`를 더했다. 내보낸 함수의 형식에 쓰인 타입도 다른 파일이 가져다 쓰지 않으면 뗐다(선언 파일을 만들지 않아 tsc가 받아들임).
- R23: 넣지 않는 파일의 규칙을 `scripts/build.mjs` 안에서 `scripts/shipped.mjs`로 옮겨 zip 만들기도 쓴다(설계에는 빌드만 적었음).
- R26: `package-lock.json`의 `version`도 지웠다.
- GitHub에서 tag-view.spec.ts의 '제 이름으로 바꾸기' 시험이 두 번 한 번씩 실패한 뒤 다시 해서 통과했다(flaky). 이름 창의 입력칸은 창이 닫혀 있어도 페이지에 있고 `press`는 보일 때까지 기다리지 않아, F2 뒤 창이 열리기 전에 Enter가 갈 수 있었다. 창이 열리고 이름이 든 것을 본 뒤 누르게 했다(창을 0.2초 늦게 열면 옛 시험은 실패, 새 시험은 통과).
- 정식 리뷰 1차(대상 9c6799a)의 ISSUE 다섯 개를 고쳤다(ISSUES.md, FIXES.md):
  - R4: 작은 창이 기본 폴더를 쓰던 것을, 창은 고른 것(`quickAddChoice`)만 적고 서비스 워커가 크롬의 옮김 알림을 받고 쓰게 바꿨다. 창이 그 순간 닫혀도 실패한 옮기기가 기본 폴더를 바꾸지 않는다. 설계와 이유의 R4를 고쳤고, 그 대신 워커가 북마크가 옮겨질 때마다 잠깐 깬다.
  - R16을 다시 고쳤다: '60개 미만'은 한 줄 23개 이상인 아주 넓은 창에서 거짓이라, 셈은 그대로 두고 문장을 잰 수(한 줄 7개 35개, 28개 98개)에 맞췄다.
  - CHANGELOG.md만 바꾼 push도 GitHub 확인을 돌리고, 낡은 '(gallery.css)' 주석 16곳을 나눈 파일로, 설정 열쇠 시험을 `src` 전체와 이어 붙인 열쇠로 넓혔다.
  - 방침(PRIVACY)의 저장하는 것에 옮긴 북마크를 더해 시행일을 2026-12-18로 바꿨다(설계에 없던 문서).
- 정식 리뷰 2차(대상 30b1c7d)의 ISSUE 넷을 고쳤다(ISSUES.md, FIXES.md):
  - R4: 작은 창의 기록(`quickAddChoice`)이 남아 나중에 다른 곳에서 그 북마크를 옮기면 기본 폴더가 바뀌던 것을, 기록을 마지막 고른 것 하나로(이미 그 폴더일 때도 바꿈) 하고 고른 시각을 넣어 1분 안의 옮김만 받게 했다. 실패하면 지운다. R4에 '작은 창 밖에서 옮겨도 기본 폴더는 바뀌지 않는다'를 더했다.
  - R16을 또 고쳤다: 폴더 창은 타일 너비가 그대로라 마지막 칸 오른쪽에 빈 곳이 남고, 그 끝에서는 다섯 줄을 잰다(실제 크기에서 한 줄 7개 49개, 28개 154개). 셈은 그대로 두고 문장을 '많아야 다섯 줄, 50개·160개 미만'으로 바꾸고, 단위 시험을 그 배치로 바꿨다.
  - 틀린 가리킴 주석 둘을 고치고, 설정 열쇠 시험이 닫는 따옴표까지를 열쇠로 보고 홀로 둔 'gallery'도 찾게 했다.
- 정식 리뷰 3차(대상 909dad4)의 ISSUE 둘을 고쳤다(ISSUES.md, FIXES.md):
  - R16을 한 번 더 고쳤다: 다섯 줄(50개·160개 미만)은 타일이 제자리에 있을 때만 맞고, 칸이 옮겨진 뒤 0.3초 동안 미끄러질 때는 줄 끝이 한 칸까지 비어 보여 더 잰다. 셈은 그대로 두고, R16에 미끄러지는 동안의 상한(많아야 일곱 줄, 70개·220개 미만)을 더하고, 단위 시험에 실제 slide 모양을 넣었다.
  - 설정 열쇠 시험이 여는 따옴표와 같은 따옴표에서 열쇠를 끝낸다(안에 다른 따옴표가 든 열쇠).
- R7: 0.1~0.5초의 짧은 대기 62개(대부분 '더 일어나지 않음'을 보는 것)는 R7의 범위 밖이라 그대로다.
