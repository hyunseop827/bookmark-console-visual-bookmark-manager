# 078 IMPLEMENTATION

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/storage/metadata-store.ts` | 수정 | 대소문자 묶기 `tagKey`(:79)·`uniqueTags`(:87), 결과 형식 `TagChange`·`TagEdit`(:111-122), `renameTag`(:200)·`deleteTag`(:215)·`revertTagEdit`(:231)이 `commit`(:299)으로 저장 한 번, 저장 중 바뀌면 다시 저장(:402) | R1-R6, R8 |
| `src/gallery/tag-index.ts` | 생성 | `tagGroups`(:67, 한 번 돌며 묶기·이름·수·폴더), `sortGroups`(:115), `tagTier`(:127, 로그 눈금 최대 5단계), `matchesTagQuery`(:139), 태그 정렬 키 `gallery.tagSort`(:46) | R1, R15-R17 |
| `src/gallery/tags.ts` | 수정 | `parseTagName`(:37-43): 빈 이름·구분자·25자 초과 거절 | R7 |
| `src/gallery/bookmarks.ts` | 수정 | `BookmarkItem.parentId`(:15), `flattenBookmarks`가 든 폴더로 채움(:26-41) | R18 |
| `src/gallery/rail.ts` | 수정 | `Category`에 bookmarks·tags(:14), `SHOW_CHOICES`(:27), `BOOKMARK_FILTERS`(:30), `shownChoice`(:37) | R9-R12 |
| `src/gallery/palette.ts` | 수정 | `check`(:91)·`moveInGroup`(:100)을 내보내 전환·거르기 radiogroup에 씀 | R14 |
| `src/gallery/index.html` | 수정 | `select#scope`를 빼고 `#show-switch`(:33), `#tag-sort`(:114), `#bookmark-filter`(:119), `#tag-cloud`(:123), `#tag-detail`(:125-135), 초기화 설명(:197), 이름 창 오류 줄(:280-281), 단축키 창 크롬 키 표(:313-316) | R7, R9, R12, R15, R16, R18, R26 |
| `src/gallery/gallery.ts` | 수정 | 보기 전환(`setScope` :870, `showScope` :1108, `clearSearch` :1123, `scopeChoice` :4009), 태그 묶음 캐시(:275, `currentTagGroups` :1436, `onTagsChanged` :2173), 태그 보기(`renderTagView` :1541~`openTagFolder` :1802), 바꾸기·합치기·지우기·되돌리기(:1858, :1930, :1968, :1988), 이름 창 확인(`askName` :3753, `checkName` :3775), 레일 칩(`filterByChip` :2929), 검색창 Esc·Enter·↓(:3707, :3717), 옮기기 창은 `startFolderPicker`로(:3271) | R1, R7, R9-R24 |
| `src/gallery/gallery.css` | 수정 | 검색 줄과 전환(:721-983, 아이콘만 :897, 아래 줄 :944), 북마크 거르기(:1406), 태그 정렬·구름·단계 크기(:1465-1588), 상세·폴더 칩(:1590-1705), 빈 상태(:1707), 단독 태그 편집기 말풍선(:2010), 단축키 창 크롬 키(:3978), 이름 오류(:4497, :4523), 좁은 창(:4700-4741), 옮기기 목록의 지금 폴더(:4796-4834), 작은 창(:4914-5113) | R9, R12, R14, R15, R18, R23, R31, R37 |
| `src/gallery/messages.ts` | 수정 | 전환·거르기·태그 보기·태그 정렬·메뉴·작은 창·단축키 창 글(한국어·영어), `search.scope`·`shortcuts.keyNow*` 뺌, 초기화·백업 설명에 태그 정렬(:251, :298) | R37 |
| `src/gallery/reset.ts` | 수정 | 화면 설정 초기화에 `gallery.tagSort`(:30) | R16 |
| `src/gallery/backup.ts` | 수정 | 화면 설정에 `tagSort`(:90, :185-186, :373-374, :586), 모르는 값은 건너뜀 | R16, R38 |
| `src/gallery/move-picker.ts` | 수정 | `QUICK_ADD_FOLDER_KEY`(:27), 지금 폴더를 맨 앞에 두는 `withCurrent`(:35-54), 갤러리 옮기기 창의 목록·거르기·키를 `startFolderPicker`(:111)로 빼 작은 창과 같이 씀 | R31, R32 |
| `src/gallery/tag-editor.ts` | 수정 | `TagField`(:46), 카드 없는 단독 모드 `startTagField`(:69: 잠그기·blur 닫기 없음) | R31 |
| `src/gallery/shortcuts-window.ts` | 수정 | 크롬 명령 둘 `CHROME_COMMANDS`(:38), `commandKey`(:44), 키 표와 '정해지지 않음' | R26 |
| `src/gallery/quick-add.html` | 생성 | 작은 창: 머리(제목·주소), 이름, 태그, 폴더 거르기·목록, 상태 줄, 북마크 취소·완료 | R31, R33, R34, R37 |
| `src/gallery/quick-add.ts` | 생성 | 폴더 고르기 `moveTo`(:118), 태그 칸 `startTags`(:181)와 제안 `offerTags`(:227), 닫기(:238), 북마크 취소(:248), 이름 저장(:290-299), Esc·⌘/Ctrl+Enter(:307), 다른 곳의 지우기·옮기기 따라가기(:330-345) | R31-R35 |
| `src/background/menus.ts` | 생성 | `registerMenus`(:20-28): 부모 `console` 아래 `quick-add`·`capture-thumbnail`(웹 페이지만), 툴바 `quick-add-action`. `onMenuClicked`(:31-35) | R25 |
| `src/background/badge.ts` | 생성 | capture.ts에서 뺀 배지 ✓·!와 툴팁(`showBadge` :18-37) | R27, R29 |
| `src/background/quick-add.ts` | 생성 | 줄 세운 `quickAdd`(:95), `addPage`(:101-130: 웹 페이지 검사, 같은 페이지 찾기, 기본 폴더 끝에 만들기, 배지), `defaultFolder`(:62), `windowPlace`(:82), `showWindow`(:137: 열린 창 → 팝업 → 새 창) | R27-R30, R32 |
| `src/background/capture.ts` | 수정 | 메뉴·배지 코드를 menus.ts·badge.ts로 옮김, `findPageBookmark`(:60-66)로 북마크 찾기(캡처와 빠른 추가가 같이 씀) | R25, R28 |
| `src/background.ts` | 수정 | onInstalled에서 `registerMenus`(:14-17), 메뉴 누름(:18), `quick-add` 명령(:20-24) | R25-R27 |
| `src/manifest.json` | 수정 | `commands.quick-add`(Alt+Shift+S, `__MSG_quickAddCommand__`), permissions 그대로 | R26, R36 |
| `src/_locales/ko/messages.json` | 수정 | `quickAddCommand` '이 페이지 북마크 추가' | R26, R37 |
| `src/_locales/en/messages.json` | 수정 | `quickAddCommand` 'Bookmark this page' | R26, R37 |
| `scripts/build.mjs` | 수정 | entryPoints에 `gallery/quick-add.ts`(:45) | R30 |
| `tests/unit/metadata-store.test.ts` | 수정 | 대소문자, 바꾸기·합치기·지우기·되돌리기, `notReady`, `set` 한 번, 저장 중 편집 | R1-R6, R8 |
| `tests/unit/tag-index.test.ts` | 생성 | 묶기·이름 고르기·3천 개, 정렬, `tagTier` 경계, `matchesTagQuery`, 태그 정렬 설정 | R1, R15-R17 |
| `tests/unit/tags.test.ts` | 수정 | `parseTagName` | R7 |
| `tests/unit/bookmarks.test.ts` | 수정 | `parentId` | R18 |
| `tests/unit/rail.test.ts` | 수정 | 범위 여섯, 전환 넷과 거르기 셋 | R9, R12 |
| `tests/unit/backup.test.ts` | 수정 | `tagSort` 읽기·쓰기·잘못된 값 | R16, R38 |
| `tests/unit/i18n.test.ts` | 수정 | quick-add.html의 글 키가 두 언어에 있음 | R37 |
| `tests/unit/move-picker.test.ts` | 수정 | `withCurrent` | R31 |
| `tests/unit/quick-add.test.ts` | 생성 | 이름·기본 폴더·창 주소·창 자리·같은 페이지, `quickAdd`(배지, 팝업·창, 두 번 눌러도 하나), 메뉴 | R25, R27-R30, R32 |
| `tests/unit/manifest.test.ts` | 수정 | `quick-add` 명령과 `quickAddCommand`, 권한 그대로 | R26, R36 |
| `tests/unit/release.test.ts` | 수정 | 빌드 결과에 quick-add.html·js·map | R30 |
| `tests/e2e/fixtures.ts` | 수정 | `chooseShow`·`shownChoice`(전환과 거르기 고르기) | R9-R12 |
| `tests/e2e/search-scope.spec.ts` | 삭제 | show-switch.spec.ts로 옮김(git mv) | R9-R13 |
| `tests/e2e/show-switch.spec.ts` | 생성 | 전환 radiogroup, 북마크·폴더·거르기, ×·Esc·Enter, 끌기, 3천 개(13개) | R9-R14, R24 |
| `tests/e2e/tag-view.spec.ts` | 생성 | 크기·정렬·검색, 열기·폴더 창·키보드, 바꾸기·합치기·지우기와 되돌리기, 빈 상태·다른 PC, 포커스, 편집기 저장, 3천 개(7개) | R7, R15-R24 |
| `tests/e2e/quick-add.spec.ts` | 생성 | 메뉴 넷, 바로 북마크와 팝업, 이미 북마크, 웹 페이지 아님, 창 모드와 다시 쓰기, 작은 창 편집과 갤러리 반영, 키와 조합, 북마크 취소, 다른 곳 옮기기, 언어·테마(10개) | R25, R27-R35, R37 |
| `tests/e2e/tags.spec.ts` | 수정 | 대소문자만 다른 태그를 하나로(레일·제안), `#scope` 대신 `chooseShow` | R1 |
| `tests/e2e/top-bar.spec.ts` | 수정 | 전환의 폭(200px, 아이콘만, 720px 이하) | R14 |
| `tests/e2e/home.spec.ts` | 수정 | 범위 메뉴 시험을 전환·거르기로 | R9-R12 |
| `tests/e2e/duplicates.spec.ts` | 수정 | `#scope` 대신 `chooseShow` | R12 |
| `tests/e2e/edit-flow.spec.ts` | 수정 | `#scope` 대신 `chooseShow` | R12 |
| `tests/e2e/drag-sort.spec.ts` | 수정 | 주석의 spec 이름 | — |
| `tests/e2e/reset.spec.ts` | 수정 | 화면 설정 초기화에 태그 정렬 | R16 |
| `tests/e2e/shortcuts.spec.ts` | 수정 | 크롬 키 두 줄 | R26 |
| `docs/ROADMAP.md` | 수정 | 2절 첫 두 줄을 `[x]`와 (078)로, 그 아래 메모를 최종 구현대로(메모는 작업 시작 커밋에서 더함) | R39 |
| `docs/DECISIONS.md` | 수정 | 078 절 | — |
| `docs/HANDOFF.md` | 수정 | 지금 상태(보기 전환·태그 보기·빠른 추가), 시험 수, 다음 번호 079, 남은 점 | — |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄과 날짜, §7.1 저장 위치(새 storage.local 항목, localStorage 줄), §8 권한 설명, §9 단축키 | — |
| `README.md` | 수정 | 기능·데이터·권한(한국어·영어) | — |
| `docs/PRIVACY.md` | 수정 | 빠른 추가는 그 탭의 주소·제목만 읽음, 새 저장 항목, 시행일 2026-12-14(한국어·영어) | — |
| `docs/STORE.md` | 수정 | 상세 설명과 권한 사유(한국어·영어) | — |

## 설계와 달라진 점

화면에 보이는 것은 DESIGN.md '설계와 이유'의 해당 절에 '(구현에서 정함)'으로 이유와 함께 더했다.

### 1단계 태그 데이터
- `parseTagName`은 앞의 `#`과 빈칸을 여럿이어도 모두 뗀다(tags.ts:37-43, 설계는 `#`만). 빈 이름과 구분자는 오류 글을 따로 둔다(설계는 `tags.tooLong`만 다시 씀).
- `renameTag`는 새 이름이 비거나 25자를 넘으면 `RangeError`를 던지고, 이것을 `notReady`보다 먼저 본다(metadata-store.ts:200-212). 화면은 이름 창에서 미리 거른다.
- `matchesTagQuery`는 낱말 여럿을 받는다. 모든 낱말이 키에 들어야 한다(tag-index.ts:139-141).
- `tagGroups`는 처음 나온 순서로 두고 `sortGroups`가 정렬한다. 같은 수의 철자는 `TAG_TIE_LOCALE` 다음 문자 코드 순이다.
- 더 내보낸 것: `TAG_TIERS`, `TagOrder`, `TagFolder`, `TagNameProblem`, `TagChange`, `TagEdit`.
- `parentId`는 노드의 값이 아니라 트리에서 든 폴더의 id로 채운다(bookmarks.ts:26-41).
- 검토에서 고침(c0b925f): `save()`가 `getBytesInUse`를 기다리는 동안 편집이 오면 다시 저장한다(metadata-store.ts:399-402, 단위 시험 3개). 078 전부터 있던 경합(`set` 중 받은 다른 PC 값)은 고치지 않았다.

### 2단계 보기 전환
- 아이콘만 보이는 경계는 창 폭이 아니라 검색 줄 폭(container query)이다. 한국어 559px·영어 619px 이하, 창으로 약 890px·1110px(설계는 1100px 안팎).
- 721px 이상에서 아이콘만으로도 들어가지 않으면 전환이 검색창 아래 줄로 내려간다(약 820px·950px부터). 이때 R9의 '검색창 오른쪽'보다 R14의 검색창 200px을 지킨다.
- 전체 아이콘은 `.folder-view-box`의 네 칸 그림을 다시 쓴다. 새 그림은 북마크 리본뿐이다.
- 태그 없음·중복에서 전환의 '북마크'를 누르면 '모두'로 간다. 북마크 보기에서 레일 칩을 누르면 제목이 '북마크 · #태그'다.
- 거르기 줄은 머리글 아래·중복 규칙 줄 위의 작은 알약이다. 북마크 보기 제목은 '북마크', 수는 모든 북마크 수다.
- 검토에서 고침(3125225): R24 시험이 '북마크' 제목과 3천 개 타일을 기다린 뒤 잰다(시험만).

### 2단계 태그 보기
- 합치면 친 철자가 이긴다(`renameTag` 두 번, 저장·되돌리기는 한 번, gallery.ts:1858-1922).
- 바꾼 뒤 새 태그의 상세가 열린다(닫힌 타일의 F2도). 되돌리면 옛 태그로, 열린 태그를 지운 뒤 되돌리면 다시 열린다.
- 검색창 Enter는 첫 태그를 열고 포커스한다. 찾은 수는 '태그 6개 중 1개'로 읽는다.
- 구름의 Tab 자리는 하나다. 마지막 줄 ↓는 첫 북마크로, 북마크 첫 줄 ↑는 열린 타일로 간다.
- Esc는 타일·상세에서, 활성 폴더 창이 없으면 그 북마크에서도 상세를 닫는다. 키보드로 연 폴더 창을 Esc로 닫으면 그 칩으로 돌아간다.
- 태그 보기를 떠나면 열린 태그가 닫힌다. 상세의 북마크는 움직임 없이 보인다(`cards--instant`).
- 없어짐 알림은 태그가 바뀌어 없어질 때만 보이고, 북마크를 지워 없어지면 조용히 닫는다.
- 확인 글은 묻는 글이다(설계의 '#a를 #b로 합칩니다…'와 다름). 둘 다 붙은 북마크가 없으면 짧은 글이고, 빨간 단추는 '합치기'·'태그 떼기'다.
- 이름 창은 오류 동안 경고색 테두리와 `aria-invalid`를 두고 단추를 끈다.
- 빈 상태 글(`category.tagsEmpty`)은 할 일을 알리는 글이다. 초기화·백업의 화면 설정 설명에 '태그 정렬'을 더했다.
- 바꾸기·지우기는 `tagEditTurn`으로 하나씩 한다. 720px 이하에서는 4·5단계를 24·30px로 줄인다.
- 타일에는 등장 움직임이 없다('쫘르륵'을 늘어놓기로 읽음, 사용자 확인 필요).
- 검토에서 고침(995165e): 포커스가 있던 타일이 없어지면 구름의 Tab 자리, 없으면 검색창으로 간다(e2e 'focus stays in 태그…' 더함).
- 고치지 않은 것: 이름 창이 열린 동안 다른 PC가 그 태그를 지우면 포커스를 잃고 없어짐 알림이 두 번 보인다. 태그 보기에서 N은 새 폴더를 만든다(단추만 숨김).

### 3단계 빠른 추가
- `findPageBookmark`는 capture.ts에 둔다. 서로 가져다 쓰는 고리를 피하려는 것이다.
- 창으로 열린 작은 창이 있으면 팝업보다 먼저 그 창을 쓴다. 크롬이 창 자리를 거절하면 자리 없이 다시 연다.
- `window=1`이면 폴더 목록이 남은 높이를 채운다. 창 바탕은 `--surface-strong`이다(배경 그림 없음).
- 이미 북마크한 페이지는 배지 ✓와 '이미 북마크한 페이지입니다'를 보인다. 탭 없이 온 명령은 지금 창의 활성 탭을 쓴다.
- 빈 태그 칸 Enter는 창을 닫는다. 이름은 0.4초 뒤·Enter·칸을 떠날 때·닫을 때 저장한다.
- 폴더를 고르면 '옮겼습니다'를 보이고 거르는 글은 둔다. 지금 폴더를 골라도 기본·최근 폴더로 남긴다.
- 북마크가 없어지면 알리고 칸을 잠근다. 태그를 읽지 못하면 태그 칸을 잠근다. '북마크 취소'는 먼저 지우고, 실패하면 창이 열린 채 남는다.
- 갤러리의 `폴더로 옮기기` 창도 같은 `startFolderPicker`를 써서, 목록을 눌러도 포커스가 거르기 칸에 남는다.
- 단축키 창 글: 제목 '어느 탭에서든', 키 없음 '정해지지 않음', 아래 글 '키는 크롬 단축키 설정에서 바꿉니다.', 세 단계는 갤러리 키가 없을 때만.
- 검토에서 고침(23bacfe): 다른 곳의 옮기기·지우기를 50ms 모아 따라간다('지금 폴더' 표시). 저장 오류를 상태 줄에 보인다. `windowPlace`는 지금 창의 왼쪽 끝보다 왼쪽으로 가지 않는다(왼쪽 모니터의 음수 좌표).
- 고치지 않은 것: 칩이 되지 않은 태그 글은 팝업이 바깥 누르기로 닫히거나 창이 다음 북마크로 바뀔 때 사라진다.

### 영향 범위
- 바꾸지 않은 파일: `src/gallery/render.ts`(필요할 때), `tests/unit/palette.test.ts`, `tests/e2e/cards.spec.ts`, `tests/e2e/capture.spec.ts`.
  - R24의 3천 개 시험은 cards.spec 대신 show-switch.spec·tag-view.spec에 두었다.
  - R25의 메뉴 id 확인은 capture.spec 대신 quick-add.spec·quick-add.test에 두었다.
- 영향 범위에 없던 파일: `tests/e2e/drag-sort.spec.ts`(주석 한 줄).
- ROADMAP 2절 메모는 작업 시작 커밋(e2ae897)에서 먼저 더하고, 이 단계에서 `[x]`와 최종 내용으로 고쳤다.
- 문서에서 '### 문서'의 줄 범위 밖도 고쳤다.
  - PRIVACY 시행일을 2026-12-14로 했다. 방침 내용이 바뀌면 시행일을 그 판의 날짜로 한다는 075의 규칙(075 DESIGN:110)을 따랐다.
  - PROJECT_CONTEXT는 7줄의 날짜도 고쳤고, §7.1에는 localStorage 줄이 없어 `gallery.tagSort`를 넣으려고 줄을 더했다.
