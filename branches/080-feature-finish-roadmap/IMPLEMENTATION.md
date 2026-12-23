# 080 IMPLEMENTATION

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 지금 제품에 더한 것, `updatedTo`, 저장 공간 창과 경고, 맥 밖과 크롬OS의 키, 포커스 테두리 3:1, 유튜브로 이어 보기 | R27 |
| `CHANGELOG.md` | 수정 | 0.1.0에 든 것 한 줄 더함·두 줄 고침, 올리기 전에 고친 것에 이 작업의 변경 | R27 |
| `README.md` | 수정 | 모두 열기·되돌리기·저장 공간, 맥 밖과 크롬OS의 키, 저장 표의 버전 번호(한국어·영어) | R15, R27 |
| `branches/080-feature-finish-roadmap/DESIGN.md` | 생성 | 이 작업의 설계 | - |
| `branches/080-feature-finish-roadmap/FIXES.md` | 생성 | 리뷰에서 나온 문제의 고침 | - |
| `branches/080-feature-finish-roadmap/IMPLEMENTATION.md` | 생성 | 이 문서 | - |
| `branches/080-feature-finish-roadmap/ISSUES.md` | 생성 | 리뷰에서 나온 문제 | - |
| `branches/080-feature-finish-roadmap/REVIEW.md` | 생성 | 리뷰 기록 | - |
| `docs/DECISIONS.md` | 수정 | 080 절, 차례에 080 줄과 '나중에 바뀐 것' | R27 |
| `docs/HANDOFF.md` | 수정 | 코드 지도에 새 모듈과 자리, 코드를 더할 때 지킬 것 여섯(되돌리는 길, 목록 다시 그리기, 북마크 트리 읽기, 그림 위의 포커스, 도구 줄의 폭, 설정에서 여는 창), 끝난 함정 뺌 | R27 |
| `docs/PRIVACY.md` | 수정 | 제한적 사용 문장, 업데이트한 버전, 정리(폴더 사진은 저절로 지움), 지난 캐시, 유튜브로 이어 보기, 시행일 2026-12-22(한국어·영어) | R25 |
| `docs/ROADMAP.md` | 수정 | 끝낸 것 `[x]`(080), 브라우저 나눠 쓰기는 하지 않기로 한 것으로, 남은 것의 까닭 | R27 |
| `docs/STORE.md` | 수정 | `storage` 사유의 버전 번호, 상세 설명에 되돌리기와 모두 열기, 크롬OS의 키(한국어·영어), 이름을 바꿀 때 고칠 글에 툴바에 고정하는 법 | R14, R15, R25, R27 |
| `src/background/capture.ts` | 수정 | 그 페이지의 북마크를 찾을 때 그 주소 그대로인 것 가운데 계정의 것, 없으면 같은 페이지 가운데 계정의 것 | R24 |
| `src/background/welcome.ts` | 수정 | 새 버전으로 바뀌면 그 번호를 적어 둠(같은 버전을 다시 읽으면 아님) | R11 |
| `src/gallery/backdrop.ts` | 수정 | 배경의 이름과 묶음 이름을 글 대신 글의 열쇠로 | R23 |
| `src/gallery/bookmarks.ts` | 수정 | `bookmarkBar`, `topPlace`(그 벌 안에서의 자리), `readBookmarkTree`(이 기기의 폴더 이름, 계정의 폴더가 앞), 목록과 홈이 그것을 씀 | R24 |
| `src/gallery/folder-carry.ts` | 수정 | `waiting`: 아직 옮기지 못한 꾸미기의 옛 열쇠, `settle`이 자리를 함께 쓰는 폴더도 정함, 다른 벌인지를 넘겨받음 | R3, R24 |
| `src/gallery/folder-colors.ts` | 수정 | 폴더 열쇠의 첫 자리를 `topPlace`로, 같은 열쇠의 폴더가 남아 있으면(다른 벌이면 본 적 없는 것도) 꾸미기를 옛 자리에도 둠(`FolderMove`의 `keep`), 같은 꾸미기가 있는 자리로 가면 합침 | R24 |
| `src/gallery/gallery.ts` | 수정 | 되돌리는 길을 쥐고 키에 잇기, 알림이 머무는 때, 모두 열기에 줄 북마크, 저장 공간 창에 줄 것과 정리, 미리보기 설명 창, 업데이트 알림, 북마크 0개 안내(폴더 타일 위에도), 조합 중의 검색, 편집 중의 태그 글, 저장하지 못한 태그가 있을 때의 백업과 자리가 난 뒤의 저장, 되돌린 뒤와 태그나 이름을 고친 뒤의 포커스(검색 결과에서 빠진 타일도, 화면 밖이면 스크롤 없이), 타일 위의 편집기를 두고 다른 것을 누를 때의 포커스, 알림의 단추에서 스크롤 없이 돌아가기(`wayTo`), 썸네일을 저장하는 사이에 한 일 지키기, 바뀐 것을 그릴 때 보던 줄을 제자리에 두기(`keepPlaces`. 태그나 썸네일만 바꿀 때도), 알림의 단추로 가는 중인 포커스(`toastHeld`), 저장할 때 지울 알림(`statusCount`), 연 태그가 되돌리기로 없어질 때의 알림, 다시 그려진 경로 단추의 포커스, 두 폴더가 다른 벌인지(`inOtherSet`), 마지막으로 옮긴 자리(`lastMoves`), 폴더 창 위에 뜬 창의 Esc, 닫자마자 다시 연 창(`onceClosed`) | R1~R3, R5~R13, R16, R21, R22, R24 |
| `src/gallery/index.html` | 수정 | 저장 공간 창과 설정의 단추, 미리보기 설명 창, 모두 열기·이어 보기 단추, 끄는 중 안내의 자리, 단축키 안내의 예시 키(Alt+Shift+G) | R1, R9, R10, R12, R15, R20 |
| `src/gallery/inline-edit.ts` | 수정 | 이름 편집기를 두고 무엇으로 포커스가 가는지 알림(`left`) | 없음(설계의 '창의 Esc와 포커스') |
| `src/gallery/messages.ts` | 수정 | 새 글(한국어·영어), 저장할 자리가 없다는 글이 정리할 곳을 말함, 환영 화면의 미리보기 글이 읽는 범위를 맞게 말함 | R1~R3, R5, R6, R8~R15, R24 |
| `src/gallery/move-picker.ts` | 수정 | 북마크바를 `bookmarkBar`로 찾음 | R24 |
| `src/gallery/open-all.ts` | 생성 | 모두 열기와 유튜브로 이어 보기, 두 번 눌러도 한 번(단추마다, 같은 북마크가 보일 때) | R9, R10 |
| `src/gallery/palette.ts` | 수정 | 테마와 배경의 이름을 그릴 때 `t()`로, `backdropLabel`, 설정에서 연 창이 닫힌 뒤의 포커스 | R1, R23 |
| `src/gallery/playlist-thumbnails.ts` | 수정 | 지난 캐시를 읽을 때 지움 | R4 |
| `src/gallery/quick-add.ts` | 수정 | 트리를 `readBookmarkTree`로 읽음 | R24 |
| `src/gallery/rail.ts` | 수정 | 하나만 남기기가 받는 차례의 주석(계정의 것이 앞) | R24 |
| `src/gallery/render.ts` | 수정 | 타일의 `폴더로 옮기기` 단추, 빠지거나 새로 그릴 타일을 먼저 치워 나머지를 제자리에 둠, `keyOfElement`를 밖에서도 씀 | R6, R8 |
| `src/gallery/shortcuts-window.ts` | 수정 | ⌘Z·Ctrl+Z를 듣고, 칸에 친 글자가 있으면 두어 둠. 창이 닫힌 뒤의 포커스는 `palette.ts`로 옮김 | R6 |
| `src/gallery/shortcuts.ts` | 수정 | `isUndoKey`, 페이지 단축키로 정할 수 없는 키에 더함, 단축키 창의 한 줄 | R6 |
| `src/gallery/storage-space.ts` | 생성 | 종류별로 재기, 남은 것 찾기, 저장 공간 창 | R1, R3 |
| `src/gallery/styles/controls.css` | 수정 | 두 단추의 아이콘, 좁은 창에서는 아이콘만, 더 좁으면 자리를 비워 둠 | R9, R10 |
| `src/gallery/styles/dialogs.css` | 수정 | 저장 공간 창과 미리보기 설명 창 | R1, R12 |
| `src/gallery/styles/folder-window.css` | 수정 | 경로 단추의 포커스 테두리 | R19 |
| `src/gallery/styles/forced-colors.css` | 수정 | 보기 단추 테두리, 고른 거르기 칩 안쪽의 선, 우리 색을 지키는 단추의 포커스 테두리, 저장 공간의 막대 | R1, R18 |
| `src/gallery/styles/home.css` | 수정 | 끄는 중 안내를 이웃 선택자로, 도구를 줄의 오른쪽에 붙임 | R9, R20 |
| `src/gallery/styles/over-picture.css` | 수정 | 배경 그림 위의 포커스 테두리에 바탕색 띠 | R19 |
| `src/gallery/styles/tile-text.css` | 수정 | 옮기기 단추의 아이콘, 단추 너비를 변수로 | R8 |
| `src/gallery/styles/tiles.css` | 수정 | 카드 높이 규칙을 뺌 | R17 |
| `src/gallery/styles/views.css` | 수정 | 작은 타일과 목록, 720px 이하의 좁은 단추 | R8 |
| `src/gallery/styles/welcome.css` | 수정 | 툴바 고정 칸 | R14 |
| `src/gallery/tag-editor.ts` | 수정 | 타일 위의 태그 편집기를 두고 무엇으로 포커스가 가는지 알림(`left`) | 없음(설계의 '창의 Esc와 포커스') |
| `src/gallery/theme.ts` | 수정 | 테마의 이름을 글의 열쇠로 | R23 |
| `src/gallery/thumbnail-editor.ts` | 수정 | 미리보기 설명 창이 뜬 동안 편집기를 닫지 않음, 저장하는 사이에 옮긴 포커스를 가져가지 않음, 저장의 시작과 끝을 알림(`saving`) | R6, R12 |
| `src/gallery/undo.ts` | 생성 | 마지막 변경의 되돌리기 하나를 쥠, 태그 편집기가 바꾼 것만 가림(`TagsChanged`), 태그 10개를 넘으면 그대로 둠, 하지 못한 변경 앞의 것을 다시 쥠(`forget`이 돌려주는 함수. 겹친 것이 모두 그럴 때도) | R6 |
| `src/gallery/web-previews.ts` | 수정 | 지난 캐시를 읽을 때 지움 | R4 |
| `src/gallery/welcome.ts` | 수정 | 툴바 고정 칸, 테마 이름을 `t()`로 | R14, R23 |
| `src/gallery/youtube.ts` | 수정 | `videoIds`, `watchVideosUrl` | R10 |
| `src/manifest.json` | 수정 | 갤러리 키: 맥 Alt+Shift+B, 그 밖 Alt+Shift+G. 바로 북마크: 크롬OS만 Alt+Shift+K | R15 |
| `src/storage/folder-color-store.ts` | 수정 | `keys`, `forget`, 옮기면서 옛 자리에도 둠(`keep`), 두 자리의 것이 같은지(`same`) | R3, R24 |
| `src/storage/folder-look-store.ts` | 수정 | `keys`, `forget`, 옮기면서 옛 자리에도 둠(`keep`), 두 자리의 것이 같은지(`same`) | R3, R24 |
| `src/storage/metadata-store.ts` | 수정 | `usage`가 항목 수도 봄, `keys`, `forget`, 저장하지 못한 편집이 있는지 | R2, R3, R5 |
| `src/storage/quota.ts` | 수정 | 경고와 창이 함께 쓰는 찬 정도(`fullness`, 90%) | R1, R2 |
| `src/storage/thumbnail-store.ts` | 수정 | `keys`, `forget` | R3 |
| `src/storage/update-note.ts` | 생성 | 알릴 새 버전을 적고 한 번 읽음 | R11 |
| `tests/e2e/backup.spec.ts` | 수정 | 저장이 거절된 태그가 있을 때 | R5 |
| `tests/e2e/cards.spec.ts` | 수정 | 북마크 0개 안내(폴더가 있을 때도) | R13 |
| `tests/e2e/custom-thumbnails.spec.ts` | 수정 | 사진을 저장하는 사이에 누른 검색칸과 되돌리기(폴더 창의 폴더도), 그사이 지운 것, 독이 다른 타일로 간 뒤의 사진과 읽지 못했다는 말 | R6 |
| `tests/e2e/dock-editors.spec.ts` | 수정 | 미리보기를 켤 때 설명 창을 거침, 독에서 태그를 고치고 되돌린 뒤의 포커스 | R6, R12, R21 |
| `tests/e2e/edit-flow.spec.ts` | 수정 | 타일 위의 편집기를 연 채 검색칸·빈 곳을 누르거나 Tab으로 나갈 때의 포커스 | 없음(설계의 '창의 Esc와 포커스') |
| `tests/e2e/find-sort.spec.ts` | 수정 | 모두 열기 다섯, 한글 조합, 이름을 고치자마자 옮기기, 닫자마자 다시 연 창 | R6~R10, R16 |
| `tests/e2e/fixtures.ts` | 수정 | 키를 흉내 내던 것을 뺌, `contrastOver`가 포커스 테두리도 잼 | R15, R19 |
| `tests/e2e/folder-looks.spec.ts` | 수정 | 저장 공간 글, 타일의 단추 넷 | R2, R8 |
| `tests/e2e/folders.spec.ts` | 수정 | 북마크바가 둘일 때(이름을 바꾸고 되돌린 폴더의 색도), 타일의 단추 넷, 다시 그려진 경로의 포커스 | R24, R8, R6 |
| `tests/e2e/home.spec.ts` | 수정 | 고대비, 배경 그림 위의 포커스 테두리, 두 단추가 생겨도 타일이 밀리지 않음 | R9, R10, R18, R19 |
| `tests/e2e/palette.spec.ts` | 수정 | 설정의 Tab 차례에 저장 공간 | R1 |
| `tests/e2e/quick-add.spec.ts` | 수정 | 저장 공간 글 | R2 |
| `tests/e2e/shortcuts.spec.ts` | 수정 | 운영체제마다의 갤러리 키, 정할 수 없는 키, '설정하기' 뒤의 포커스 | R6, R15 |
| `tests/e2e/storage-space.spec.ts` | 생성 | 저장 공간 창, 정리, 90% 경고, 자리가 난 뒤의 저장, 설정에서 연 창이 닫힌 뒤의 포커스 | R1~R3 |
| `tests/e2e/tag-view.spec.ts` | 수정 | 태그 밖에서 되돌린 뒤의 포커스, 태그를 고치고 Shift+Tab으로 나갈 때의 포커스(설계의 '창의 Esc와 포커스') | R22 |
| `tests/e2e/tags.spec.ts` | 수정 | 편집 중의 태그 글 셋, 저장 공간 글 | R21, R2 |
| `tests/e2e/top-bar.spec.ts` | 수정 | 설정의 끝 차례에 저장 공간 | R1 |
| `tests/e2e/undo.spec.ts` | 생성 | 키로 되돌리기, 연 태그가 없어지는 되돌리기, 검색 결과에서 빠진 타일의 포커스(북마클릿, 화면 밖의 타일도), 알림이 머무는 때, 편집기를 연 채 누른 되돌리기, 스크롤한 뒤에 누른 되돌리기, 연 태그가 없어지는 사이의 되돌리기, 설정과 독의 단추로 돌아가기, 이어서 연 편집기 뒤의 태그 되돌리기, 타일이 늘거나 빠지거나 높아질 때 보던 곳(검색 결과와 폴더 창도), 좁은 창의 옮기기 단추 | R6~R8 |
| `tests/e2e/web-previews.spec.ts` | 수정 | 미리보기를 켤 때 설명 창을 거침 | R12 |
| `tests/e2e/welcome.spec.ts` | 수정 | 업데이트 알림(다른 탭 뒤에서 열린 때도, 누른 뒤의 포커스), 툴바 고정 칸 | R6, R11, R14 |
| `tests/unit/backdrop.test.ts` | 수정 | 배경 이름이 글의 열쇠 | R23 |
| `tests/unit/background.test.ts` | 수정 | 처음 설치와 업데이트 | R11 |
| `tests/unit/bookmarks.test.ts` | 수정 | 북마크바 고르기, 이 기기의 폴더 이름과 열쇠 | R24 |
| `tests/unit/contrast.test.ts` | 수정 | 포커스 테두리 3:1 | R19 |
| `tests/unit/folder-carry.test.ts` | 수정 | 두 벌의 같은 폴더(이름을 되돌린 것, 하나에 적용한 것), 아직 옮기지 못한 꾸미기 | R3, R24 |
| `tests/unit/folder-colors.test.ts` | 수정 | `forget`, 같은 열쇠의 폴더가 남은 때 | R3, R24 |
| `tests/unit/folder-look-store.test.ts` | 수정 | `forget` | R3 |
| `tests/unit/i18n.test.ts` | 수정 | 테마와 배경의 이름이 두 언어로 있음 | R23 |
| `tests/unit/manifest.test.ts` | 수정 | 운영체제마다의 키 | R15 |
| `tests/unit/metadata-store.test.ts` | 수정 | 항목 수의 경고, `forget` | R2, R3 |
| `tests/unit/playlist-thumbnails.test.ts` | 수정 | 지난 캐시 | R4 |
| `tests/unit/quick-add.test.ts` | 수정 | 두 벌에 다 있는 페이지의 북마크 찾기 | R24 |
| `tests/unit/release.test.ts` | 수정 | `theme-boot.js` 10KB 아래, 한글 없음 | R23 |
| `tests/unit/shortcuts.test.ts` | 수정 | 되돌리는 키 | R6 |
| `tests/unit/storage-space.test.ts` | 생성 | 종류별로 재기, 남은 것 찾기 | R1, R3 |
| `tests/unit/theme.test.ts` | 수정 | 테마 이름이 글의 열쇠 | R23 |
| `tests/unit/thumbnail-store.test.ts` | 수정 | `forget` | R3 |
| `tests/unit/undo.test.ts` | 생성 | 마지막 하나만, 되돌릴 수 없는 변경 뒤, 다른 곳에서 바뀐 태그, 10개 상한, 하지 못한 변경(겹친 것도) 앞의 것 | R6 |
| `tests/unit/update-note.test.ts` | 생성 | 한 번만 알림 | R11 |
| `tests/unit/web-previews.test.ts` | 수정 | 지난 캐시 | R4 |
| `tests/unit/youtube.test.ts` | 수정 | 이어 볼 영상과 주소 | R10 |

## 설계와 달라진 점

화면에 보이는 것은 DESIGN.md '설계와 이유'의 해당 절에 '(구현에서 정함)'으로, 리뷰 뒤에 고치며 정한 것은 '(리뷰 뒤에 정함)'으로 이유와 함께 더했다.

- 시험의 자리: 저장 공간(R1~R3)은 `storage.spec.ts`가 아니라 `storage-space.spec.ts`에, 되돌리기(R6~R8)는 `keyboard.spec.ts`가 아니라 `undo.spec.ts`에 두었다. 북마크바(R24)는 단위 시험에 브라우저 시험 하나를 더했다.
- R17: 검증 방법에 '규칙을 뺀 빌드에서 시험이 실패하는지'라고 적었는데, 규칙이 필요 없어 뺐다. 네 보기(작은·보통·큰 타일, 목록)의 폴더 창에서 규칙이 있을 때와 없을 때의 높이가 같은 것을 쟀다.
- R20: 북마크 3,000개에서 타일 하나를 숨기거나 보일 때 스타일 계산이 14.0ms에서 1.5ms로 줄었다(main의 빌드와 이 빌드를 같은 스크립트로, 60번의 평균).
- R21을 두 번 고쳤다. 전체 브라우저 시험이 잡은 것이다. 처음에는 편집 중에 태그 글을 모두 바꿨는데, 첫 태그를 치자마자 레일이 나타나 편집하는 타일을 55px 밀고 그 타일의 태그 줄이 늘었다. 이제 그 둘은 편집이 끝날 때 바꾼다. 누름이 끝나는 때도 0ms 타이머가 아니라 그 클릭이 끝난 순간이다. 다른 타일의 태그 단추를 눌러 편집기를 닫으면 '태그 없음' 목록이 그 뒤의 편집이 끝날 때까지 새로 그려지지 않을 수 있던 것도 함께 고치고 시험을 더했다.
- 설정에 단추가 하나, 타일에 단추가 하나 늘어, 개수와 Tab 차례를 세던 시험 넷(`palette`·`top-bar`·`folder-looks`·`folders`)의 기대값을 고쳤다.
