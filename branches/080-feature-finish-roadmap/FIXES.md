# 080 FIXES

커밋을 따로 적지 않은 것은 모두 1720f23에 들었다. '시험'은 그 파일에 더하거나 고친 것이다.

## ISSUE-001

수정: `src/gallery/gallery.ts`의 `applyFilter`. 북마크가 하나도 없고 아무것도 찾지 않는 '전체'에 폴더 타일만 있으면, 그 위에 같은 안내를 보인다. 시험: `cards.spec.ts`.

## ISSUE-002

수정: `src/gallery/undo.ts`의 `TagsChanged`, `gallery.ts`의 `openEditor`·`keepTagsBack`. 편집기가 저장할 때마다 바꾸기 전과 뒤를 적어, 다른 곳에서 바뀐 것은 되돌릴 것에서 뺀다. 다른 곳에서만 바뀌었으면 되돌릴 것으로 치지 않아 앞선 변경이 남는다. 시험: `undo.test.ts`, `undo.spec.ts`.

## ISSUE-003

수정: `gallery.ts`의 `lastMoves`·`moveBack`. 크롬이 알리는 옮긴 사건에서 마지막 자리를 적어 두고, 우리가 옮긴 자리와 다르면 두어 둔다. 옆 북마크가 지워져 밀린 자리는 사건이 없어 '다시 바뀜'이 되지 않는다. 시험: `undo.spec.ts`.

## ISSUE-004

수정: `src/gallery/styles/controls.css`, `home.css`, `src/gallery/index.html`. 아이콘만 남기는 폭을 넓히고, 아이콘만으로도 줄이 바뀔 수 있는 폭에서는 숨은 동안에도 두 단추의 자리를 비워 둔다. 480~1800px을 5px마다, 두 언어로 main의 빌드와 견줘 쟀다: 타일이 움직이는 폭이 없고, main보다 줄이 늘어난 폭도 없다. 시험: `home.spec.ts`(폭 20곳, 두 언어).

## ISSUE-005

수정: `IMPLEMENTATION.md`의 세 행과, 다시 읽다 찾은 `DESIGN.md`의 '한 줄에 넷'(북마크 타일의 단추는 다섯이다).

## ISSUE-006

수정: `DESIGN.md`의 '창의 Esc와 포커스', `CHANGELOG.md`, `docs/DECISIONS.md` 080 절. main의 빌드로 돌려 봤다: 폴더 창에서 키보드로 단축키·백업·초기화 창을 열고 Esc를 누르면 폴더 창까지 닫혔다. 지금은 뜬 창만 닫힌다.

## ISSUE-007

수정: `gallery.ts`의 `cleanStorage`. 확인한 뒤 다시 세어 지울 것이 없으면 그렇다고 알리고, 되돌리기를 잊지 않는다. `DESIGN.md`에도 적었다. 시험: `storage-space.spec.ts`.

## ISSUE-008

수정: `src/storage/quota.ts`의 `fullness`를 경고(`metadata-store.ts`)와 창(`storage-space.ts`)이 함께 쓴다. 시험: `storage-space.spec.ts`.

## ISSUE-009

수정: `src/gallery/open-all.ts`의 `once`. 여는 동안과 그 뒤 1초 안에 다시 누른 것은 세지 않는다. 시험: `find-sort.spec.ts`.

## ISSUE-010

수정: `src/gallery/messages.ts`의 `welcome.previewsAbout`(한국어·영어).

## ISSUE-011

수정: `README.md`, `docs/STORE.md`(한국어·영어).

## ISSUE-012

수정: `messages.ts`의 백업 주석을 `settings.backup` 위로 옮겼다.

## ISSUE-013

수정: 1720f23의 코드로 `npm run package`와 `npm run screenshots`를 다시 돌려 `release/`의 zip과 그림 다섯 장을 새로 만들었다(커밋하지 않는 파일). zip은 파일 20개이고 소스맵이 없다. 그림에 지금의 보기 단추와 북마크 수가 보인다.

다시 만듦: 리뷰 뒤에 코드가 바뀌어, 마지막 코드(3d73875)로 같은 두 명령을 다시 돌려 `release/`를 바꿨다. zip은 216,805바이트, 파일 20개, 소스맵 없음, 버전 0.1.0이다. 그림 다섯 장을 눈으로 보았다.

## ISSUE-014

수정: `src/gallery/bookmarks.ts`의 `topPlace`. 두 벌 모두 그 벌 안에서의 자리로 세어, 한 벌이 생기거나 없어져도 열쇠가 바뀌지 않는다. 열쇠가 같은 폴더가 둘일 때 하나의 이름을 바꾸면 남은 폴더의 꾸미기를 그대로 둔다(`folder-colors.ts`의 `FolderMove`, `folder-color-store.ts`·`folder-look-store.ts`의 `move`). 시험: `bookmarks.test.ts`, `folder-carry.test.ts`, `folder-colors.test.ts`.

## ISSUE-015

수정: `bookmarks.ts`의 `readBookmarkTree`가 계정의 폴더를 앞에 두고, `gallery.ts`의 `deleteDuplicates`도 그것으로 읽는다. 바로 북마크와 화면 캡처가 그 페이지의 북마크를 찾을 때도 계정의 것을 고른다(`src/background/capture.ts`). 시험: `bookmarks.test.ts`, `quick-add.test.ts`.

이어서(ISSUE-031): 그 주소 그대로인 북마크가 하나라도 있으면 그 가운데에서 고르므로, 이 기기에만 그대로 있으면 이 기기의 것이다. 문서의 말을 그렇게 좁혔다.

## ISSUE-016

수정: `src/gallery/folder-carry.ts`의 `waiting`, `gallery.ts`의 `leftOf`. 있는 폴더로 옮길 것이 남은 옛 열쇠는 남은 것으로 세지 않는다. 시험: `folder-carry.test.ts`, `storage-space.spec.ts`.

## ISSUE-017

수정: `src/gallery/styles/views.css`. 720px 이하에서는 단추를 22px로 한다(다섯이 전의 넷 자리에 들어감). 시험: `undo.spec.ts`(폭 1000·720·560·480과 폴더 창).

## ISSUE-018

수정: `gallery.ts`의 `checkUsage`. 자리가 없어 저장하지 못한 태그가 있으면, 저장소가 바뀔 때 다시 저장해 본다. 시험: `storage-space.spec.ts`.

## ISSUE-019

수정: `docs/PRIVACY.md`(한국어·영어), `docs/DECISIONS.md`.

## ISSUE-020

수정: `gallery.ts`의 `startStatusTimer`. 탭이 보이지 않는 동안에는 알림의 시간을 세지 않는다. 시험: `find-sort.spec.ts`.

## ISSUE-021

수정: `messages.ts`의 `welcome.notPinned`. 한국어 글에 영어 이름을 함께 적었다. 시험: `welcome.spec.ts`.

## ISSUE-022

수정: `src/gallery/palette.ts`. 설정에서 연 창(단축키·백업·가져오기·저장 공간·초기화)이 닫힐 때 포커스가 갈 곳이 없으면 설정 단추로 보낸다. 시험: `storage-space.spec.ts`.

## ISSUE-023

수정: `docs/STORE.md`의 '이름을 바꿀 때'.

## ISSUE-024

수정: `gallery.ts`의 `refreshTags`·`undoTagEdit`. 독의 단추를 새로 그린 뒤 같은 단추에 포커스를 돌려준다. 시험: `dock-editors.spec.ts`.

## ISSUE-025

수정: `gallery.ts`의 `openEditor`. 저장한 이름을 북마크의 노드에도 적는다. 시험: `find-sort.spec.ts`.

## ISSUE-026

수정: `gallery.ts`의 `focusBeforeToast`·`undoLast`와 알림의 `focusin`. 적어 둔 자리는 한 번 쓰면 잊고, 포커스가 알림에 없던 되돌리기는 쓰지 않는다. 시험: `undo.spec.ts`.

## ISSUE-027

수정: `gallery.ts`의 `sayUpdated`. 탭이 보이지 않으면 보일 때까지 기다린 뒤 알리고, 버전 번호도 그때 지운다. 시험: `welcome.spec.ts`.

## ISSUE-028

수정: `gallery.ts`의 `onceClosed`. 세 창(`confirmDelete`, `askMoveTarget`, `askName`)이 이것으로 닫힘을 기다린다. 다시 열 때 앞서 묻던 쪽을 먼저 끝내고, 창이 열려 있는 동안 온 닫힘 신호는 넘긴다. 시험: `find-sort.spec.ts`(고치기 전 코드에서는 실패함).

## ISSUE-029

수정(58dc518): `src/gallery/gallery.ts`의 `undoTagEdit`. 태그를 다시 그린 뒤에 무엇을 되돌렸는지 말하고, 그려지며 포커스가 사라졌으면 `keepTagFocus`로 남은 태그나 검색칸에 둔다. 포커스가 처음부터 없었으면 그대로 둔다(ISSUE-026). 폴더 창의 경로 단추는 그릴 때마다 새로 만들어져 포커스를 잃었으므로, `rememberFocus`가 같은 단추로 돌려놓는다. 시험: `undo.spec.ts`, `folders.spec.ts`(둘 다 고치기 전 코드에서는 실패함).

## ISSUE-030

수정(58dc518): `src/gallery/undo.ts`의 `TagsChanged.edit`. 뗀 태그까지 넣으면 10개를 넘을 때는(저장소처럼 대소문자만 다른 것은 하나로 셈) 지금의 태그를 돌아갈 곳으로 삼는다. 그러면 아무것도 바뀌지 않고 '그 뒤에 다시 바뀌어 되돌릴 것이 없습니다.'라고 한다. 일부만 돌려놓지 않는다. 시험: `undo.test.ts`.

## ISSUE-031

수정(58dc518): 코드는 그대로 두고 문장을 좁혔다(`DESIGN.md` '북마크바 고르기', `docs/DECISIONS.md` 080 '북마크바가 둘일 때', `capture.ts`의 주석, 이 문서의 ISSUE-015). 보고 있는 주소 그대로인 북마크를 먼저 찾는 것은 078부터의 동작이고, 두 벌 때문에 바꿀 까닭이 없다.

## ISSUE-032

수정(58dc518): `src/gallery/folder-colors.ts`의 `colorMoves`. 옛 자리에 다른 벌의 폴더가 있으면 본 적 없는 것이어도 꾸미기를 그대로 둔다. 같은 벌의 폴더는 전과 같다. 다른 벌인지는 북마크의 `syncing`으로 보고 `gallery.ts`가 `folder-carry.ts`에 넘긴다. 시험: `folder-colors.test.ts`, `folder-carry.test.ts`, `folders.spec.ts`(고치기 전 코드에서는 실패함).

## ISSUE-033

수정(58dc518): `src/gallery/open-all.ts`의 `onPress`(ISSUE-009의 `once`를 대신함). 1초를 단추마다 따로 센다. 세지 않은 누름이 1초를 새로 시작하는 것은 그대로 두고 문서에 적었다. 키를 누르고 있는 동안 1초마다 다시 열리지 않게 하려는 것이다. 시험: `find-sort.spec.ts`(고치기 전 코드에서는 실패함).

## ISSUE-034

수정(58dc518): `tests/e2e/find-sort.spec.ts`. 되돌린 타일이 화면에 보일 때까지 기다린다. CPU를 20배 느리게 하면 고치기 전에는 세 번에 두 번 실패하고, 고친 뒤에는 세 번 모두 통과한다.

## ISSUE-035

수정(58dc518): 되돌아온 자리에 똑같은 꾸미기가 있으면 미루지 않고 옮긴다(`folder-colors.ts`의 `colorMoves`, 두 저장소의 `same`). 그 자리의 것은 그대로이고 옛 이름에 남은 것만 없어진다. 그사이 다르게 꾸민 것은 전처럼 기다리되, 자리를 함께 쓰는 폴더 가운데 하나에 적용하거나 지우면 기다리던 것을 옮기지 않는다(`folder-carry.ts`의 `settle`). 시험: `folder-colors.test.ts`, `folder-carry.test.ts`, `folders.spec.ts`(고친 곳을 하나씩 빼면 실패함).

## ISSUE-036

수정(58dc518): `src/gallery/open-all.ts`의 `onPress`. 다시 그려졌는지가 아니라 보이는 북마크가 앞서 누를 때와 같은지를 본다. 여는 동안의 누름은 세지 않는다고 문서에 적었다. 시험: `find-sort.spec.ts`(고치기 전 코드에서는 실패함).

## ISSUE-037

수정(58dc518): 문장에 두 경우를 더했다(`DESIGN.md` '되돌리기'와 '북마크바 고르기', `docs/DECISIONS.md` 080). `gallery.ts`의 `undoTagEdit` 주석도 맞췄다.

## ISSUE-038

수정(ecfd426): `src/gallery/gallery.ts`의 `rememberFocus`. 포커스를 잃었는지를 `focusLost`로 본다. 검색은 타일을 숨기기만 하고 크롬은 숨은 것의 포커스를 조금 뒤에 놓으므로, 숨은 타일에 있는 포커스도 잃은 것이다. 리뷰가 참고로 적은 경우(검색 결과에서 타일의 편집기로 태그를 뗌, main에도 있던 것)와 다른 PC가 태그를 바꾼 경우도 같은 곳이라 함께 고쳐졌다. 시험: `undo.spec.ts`(세 경우 모두 고치기 전 코드에서는 실패함).

## ISSUE-039

수정(4a3d05b): `DESIGN.md` '되돌리기'의 문장에 이름을 더했다. 여기서 고치거나 다른 곳에서 바뀌어 빠질 때도 같다고 적었다. 동작은 그대로다.

## ISSUE-040

수정(4a3d05b): `src/gallery/gallery.ts`의 `rememberFocus`와 `focusTile`. 포커스가 있던 타일이 조금도 보이지 않았으면(`inSight`) 스크롤하지 않고 포커스만 옮긴다. 다른 곳에서 지운 타일도 같은 곳이라 함께 고쳐졌다. 편집기를 닫아 타일로 돌아갈 때(`openEditor`의 `end`)도 같게 했다. 시험: `undo.spec.ts`(고치기 전 코드에서는 실패함).

## ISSUE-041

수정(4a3d05b): `DESIGN.md` '되돌리기'의 문장을 태그의 되돌리기로 좁히고, 그 밖의 것은 전과 같다고 적었다. 태그의 이름 바꾸기·합치기·지우기를 키로 되돌린 뒤도 따로 적었다. 동작은 그대로다.

## ISSUE-042

수정(4a3d05b): `src/gallery/gallery.ts`의 `placeIn`. 타일의 자리를 그 앞에 있는 포커스 되는 타일의 수로 센다. 편집기를 닫을 때도 같은 함수를 쓴다. 시험: `undo.spec.ts`(고치기 전 코드에서는 실패함).

## ISSUE-043

수정(4a3d05b): `DESIGN.md` '되돌리기'에 태그 줄과 태그 보기의 것을 나누어 실제대로 적었다. 동작은 그대로다.

## ISSUE-044

수정(4a3d05b): `CHANGELOG.md` 맨 위 묶음에 두 줄(ISSUE-045의 것도).

## ISSUE-045

수정(4a3d05b): `src/gallery/inline-edit.ts`와 `src/gallery/tag-editor.ts`가 편집기를 두고 다른 것으로 포커스가 가는 중이면(`left`) 그렇다고 알리고, `gallery.ts`의 `end`가 그 포커스가 닿은 다음에 본다. 닿은 곳이 없거나(다시 그려져 없어짐) 그 타일이 든 폴더 창의 빈 곳이면 타일로 간다. `DESIGN.md` '창의 Esc와 포커스'에 적었다. 시험: `edit-flow.spec.ts`(고치기 전 코드에서는 실패함).

## ISSUE-046

수정(8c7d483): `src/gallery/gallery.ts`의 `focusBeforeToast`와 새 함수 `wayTo`. 알림의 단추로 오기 전의 자리를 요소로 쥐지 않고 그리로 돌아가는 길로 쥔다. 편집기에서 왔으면 고치던 타일(`focusEdited`), 그 밖은 화면이 다시 그려질 때 쓰는 규칙(`rememberFocus`·`rememberRail`)이다. '같은 뿌리지만 이번에 생긴 것이 아닌 것'(독의 태그 편집기, 썸네일 편집기)도 함께 고쳐졌다. 이름을 고친 채 누르면 이름을 저장하며 알림을 지워 누름이 사라지던 것(main에도 있던 것)도 같은 곳이라 고쳤다(`clearStatus`). `DESIGN.md` '되돌리기'와 `docs/DECISIONS.md` 080에 적었다. 시험: `undo.spec.ts`(누름 90ms. 고치기 전 코드에서는 실패함).

## ISSUE-047

수정(8c7d483): `DESIGN.md` '되돌리기'의 문장에 ‹ ›와 줄에서 밀려난 태그를 더하고, 아래 줄을 '그 밖의 단추'로 좁혔다. 동작은 그대로다.

## ISSUE-048

수정(8c7d483): `src/gallery/gallery.ts`의 `end`. 가려던 것이 태그를 고치며 다시 그려졌으면 다시 그려진 같은 것으로 간다. 두 편집기가 어디로 가는지를 넘긴다(`inline-edit.ts`·`tag-editor.ts`의 `left`). 없어졌을 때의 자리까지 `DESIGN.md` '창의 Esc와 포커스'와 `docs/DECISIONS.md` 080에 적었다. 시험: `tag-view.spec.ts`(고치기 전 코드에서는 실패함).

## ISSUE-049

수정(8c7d483): `DESIGN.md` '되돌리기'의 북마클릿 문장에 포커스가 타일로 돌아갈 차례인 두 경우를 적었다. main에서도 같은 동작이고, 링크가 없는 타일에 포커스를 주려면 타일의 모양을 바꿔야 해서 코드는 그대로 두었다.

## ISSUE-050

수정(aee15ab): `src/gallery/gallery.ts`의 `wayTo`·`rememberFocus`(`still`)·`focusBeforeToast`. 알림의 단추에서 돌아갈 때는 갈 타일이 보였든 아니든 스크롤하지 않는다. 푸는 길에 적힌 '돌아가는 순간에 보이는지'로 정하지 않은 까닭: 갈 타일이 화면 밖이면 어차피 스크롤하지 않고, 보이면 스크롤할 것이 없다. 되돌린 것이 이어서 그려져 그 타일이 빠질 때도 스크롤하지 않게 했다(a978ff5, `stillFocused`). `DESIGN.md` '되돌리기'와 `docs/DECISIONS.md` 080에 적었다. 시험: `undo.spec.ts`(고치기 전 코드에서는 실패함).

## ISSUE-051

수정(aee15ab): ㉠ `gallery.ts`에서 알림의 단추에 포커스가 있는 동안에는 연 태그가 없어져 닫혀도 닫았다고 말하지 않는다. ㉡ `clearStatus`는 단추에 포커스가 있는 알림을 남기고, 편집기를 연 뒤에 뜬 말은 지우지 않는다. 둘 다 `DESIGN.md` '되돌리기'에 적었다. 시험: `undo.spec.ts`, `custom-thumbnails.spec.ts`(고치기 전 코드에서는 실패함).

## ISSUE-052

수정(a978ff5): `thumbnail-editor.ts`의 `saving`과 `gallery.ts`의 `openEditor`(`told`·`applied`·`sayNotSaved`). 편집기가 먼저 닫혔어도 저장이 끝나면 그 그림을 그리고, 하지 못했으면 알림으로 말한다. 시험: `custom-thumbnails.spec.ts`(고치기 전 코드에서는 실패함).

## ISSUE-053

수정(a978ff5): `undo.ts`의 `forget`. 저장을 시작할 때 앞의 것을 잊고, 하지 못했으면 돌려준 함수로 다시 쥔다(그사이 다른 것을 바꿨거나 이미 되돌렸으면 쥐지 않는다). 시험: `undo.test.ts`, `custom-thumbnails.spec.ts`(고치기 전 코드에서는 실패함).

## ISSUE-054

수정(a978ff5): `gallery.ts`의 `wayTo`(설정 안이면 설정 단추로), `focusAgain`(독이 놓은 타일과 창), `showStatus`(단추에 포커스가 있는 알림을 다른 알림이 대신할 때), 알림의 `focusin`·`focusout`(다른 창에 갔다 온 때), `sayUpdated`·`offerShortcut`. 시험: `undo.spec.ts`, `welcome.spec.ts`, `shortcuts.spec.ts`.

## ISSUE-055

수정(a978ff5): `gallery.ts`의 `keepPlace`와 `render(true)`, `render.ts`의 `renderTiles`(빠지거나 새로 그릴 것을 먼저 치움). 맨 위에 보이던 줄을 화면의 같은 자리에 둔다. 크롬의 스크롤 고정을 그릴 때마다 끄는 길은 쓰지 않았다. 목록 보기에서 위의 것이 빠지면 그만큼 밀리고, 검색을 지울 때 보던 타일을 따라가는 것(079)이 깨진다. `DESIGN.md` '되돌리기'와 `docs/DECISIONS.md` 080에 적었다. 시험: `undo.spec.ts`의 둘(고치기 전 코드에서는 실패함). 네 보기(목록·작은·보통·큰 타일)에서 바뀌는 것 14가지를 포커스가 있을 때와 없을 때로 쟀다.

다시 수정(3d73875): 목록을 다시 그리지 않고 타일만 바꾸는 길까지 넓혔다. ISSUE-058에 적은 것과 같은 수정이다.

## ISSUE-056

수정(a978ff5): `gallery.ts`의 `undoTagEdit`. 열린 편집기가 모두 닫힐 때까지 기다린다. 시험: `undo.spec.ts`(고치기 전 코드에서는 실패함).

## ISSUE-057

수정(a978ff5): `gallery.ts`의 `openEditor`(`toEdited`). 저장하는 사이에는 그 창의 닫기 단추로 간다. 시험: `custom-thumbnails.spec.ts`(고치기 전 코드에서는 실패함).

## ISSUE-058

수정(3d73875): `src/gallery/gallery.ts`의 새 함수 `keepPlaces`(갤러리와 열린 폴더 창의 목록 모두에 `keepPlace`)로 태그나 썸네일만 바꾸는 길을 모두 감쌌다. `refreshTags`, `showChangedTags`(편집 중에 온 것), `showTagsNow`(여기서 고치는 태그), `refreshThumbnails`, 편집기의 `end`다. ㉢은 새로 만든 타일이 그려지기 전까지 어림한 높이를 쓰기 때문이어서, 화면에 있는 타일이 바로 제 높이를 갖게 한 뒤에 맞춘다(`drawNow`). ㉡의 까닭은 짐작한 대로였다(크롬은 머리줄 뒤에 가린 줄을 기준으로 잡는다). 문서에서 좁히지 않은 까닭: 입력이 흔하다(다른 PC, 바로 북마크, 독의 태그 편집).

- `DESIGN.md` '되돌리기', `docs/DECISIONS.md` 080의 '보던 곳', `docs/HANDOFF.md`의 '목록을 다시 그리는 일', `CHANGELOG.md`를 맞췄다. 079를 가리키던 괄호는 검색어를 치는 동안의 이야기라고 밝혔다.
- 시험: `undo.spec.ts`의 둘(고치기 전 코드에서는 실패함. 검색 결과에서 빠지고 드는 타일, 머리줄에 가린 줄의 태그, 잇따라 온 썸네일과 태그).
- 리뷰가 쓴 측정을 고친 빌드에서 두 폭으로 다시 돌렸다. 맨 위에 보이던 줄은 모두 제자리다(±1px).
- 북마크 3,000개에서 태그 하나가 바뀔 때 드는 시간이 33~61ms에서 72~96ms가 됐다(같은 스크립트로 세 번씩).

## ISSUE-059

수정(3d73875): `gallery.ts`의 `focusGoing`과 `toastHeld`. 편집기가 닫히며 포커스가 가는 곳이 알림의 단추이면 이미 그 단추에 있는 것으로 본다. `DESIGN.md` '되돌리기'의 문장도 고쳤다. 시험: `undo.spec.ts`(고치기 전 코드에서는 실패함).

## ISSUE-060

수정(3d73875): `src/gallery/undo.ts`의 `forget`. 겹친 저장을 한 묶음으로 세어, 하나도 하지 못했을 때 그 앞의 것을 다시 쥔다. 시험: `undo.test.ts`.

## ISSUE-061

수정(3d73875, 문서만): `DESIGN.md` '되돌리기'에 편집기가 열려 있는 동안에는 ⌘Z를 듣지 않는다고 적었다. 동작은 R6대로라 그대로다.

## ISSUE-062

수정(3d73875, 문서만): `DESIGN.md` '되돌리기'와 `docs/DECISIONS.md` 080, `CHANGELOG.md`에 이어 연 편집기가 있을 때를 적었다. 코드를 바꾸지 않은 까닭: 폴더의 그림은 목록을 다시 그려 보이는데(`showColors`), 무엇을 고치는 동안에는 목록을 다시 그리지 않는 것이 전부터의 규칙이다.

## ISSUE-063

수정(3d73875): `gallery.ts`의 `stillFocused`. 돌아간 뒤에 키나 마우스를 누르거나 2초가 지나면 스크롤하지 않는 예외가 끝난다. `DESIGN.md` '되돌리기'에 적었다. 시험: `undo.spec.ts`(고치기 전 코드에서는 실패함).

## ISSUE-064

반박(이 작업에서는 고치지 않음): 이 작업이 만든 밀림이 아니다. main의 빌드에서도 같은 자리에서 똑같이 56px 밀린다(리뷰가 쓴 스크립트로 두 폭·네 보기를 잼). 북마크 전체의 태그가 0개와 1개 사이를 오갈 때나, 조금 내려온 채 검색 결과 맨 앞에 새것이 들어올 때뿐이다. 사용자가 '일단 등록하고 고쳐서 업데이트하는 방향'을 말해, 고침은 다음 작업으로 미룬다(고친 코드와 시험을 만들어 두었다). 그때까지의 예외를 `DESIGN.md` '되돌리기'에 적었다.

## ISSUE-065

반박(이 작업에서는 고치지 않음): 이 작업에서 생겼지만(포커스가 없으면 main은 0px) 한 번에 2px 이하라 눈에 띄지 않고, 다른 PC의 변경이 하나씩 따로 올 때뿐이다. 까닭은 ISSUE-064와 같이 다음 작업으로 미루는 것이고, 예외를 `DESIGN.md` '되돌리기'에 적었다.
