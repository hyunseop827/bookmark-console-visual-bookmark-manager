# 064 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/storage/folder-look-store.ts` | 생성 | sync 항목 `fl.<폴더 열쇠>` = `{t}` 또는 `{u}`. `storedFolderLook`(`:39`, 글은 063처럼 다듬고 주소는 020 검사, 둘 다면 주소, 그 밖은 없는 것), `FolderLookStore`(`:55`)의 `get`(`:86`), `has`(`:98`, 읽지 못하는 값도 참, 쓰는 동안 그 쓰기가 쓰는 열쇠는 쓰기 전의 상태), `set`(`:112`, 바뀔 때만, `th.*`와 같은 상한 검사), `setText`(`:136`, 글자·색을 한 차례에: 글자, 색 쓰기, 색이 실패하면 이 차례가 쓴 것이 아직 그대로일 때만 그 차례 시작 때의 값으로 되돌림), `move`(`:215`, 저장된 값 그대로 한 번 쓰고 한 번 지움, 실패하면 건드린 열쇠를 저장된 대로 다시 읽고 알림), 쓰기는 하나씩 차례로, 끝나면 쓴 열쇠를 한 번 알림(`inTurn`, `:255`), `onChange`(`:274`) | R4, R5 |
| `src/storage/folder-color-store.ts` | 수정 | `move`(`:103`)가 색이 없는 열쇠는 건너뛰고, 옮길 색이 없으면 쓰지 않음, 실패하면 저장된 대로 다시 읽고 알림. `set`(`:85`)과 `move`는 하나씩 차례로, 끝나면 한 번 알림(`inTurn`, `:125`). `has`(`:78`, 쓰는 동안 그 쓰기가 바꾸는 열쇠는 쓰기 전의 상태). `'fc'` 꼴은 그대로 | R5 |
| `src/gallery/folder-shape.ts` | 생성 | 모양 넷(`:11`), localStorage `gallery.folderShape`(`:22`), 읽기·저장(`:32`, `:44`), `<html data-folder-shape>`(`:56`), 다른 탭 따라가기(`startFolderShape`, `:61`) | R6 |
| `src/gallery/theme-boot.ts` | 수정 | head에서 `startFolderShape()`(`:9`) | R6 |
| `src/gallery/render.ts` | 수정 | `addFolderCover`(`:376`, 사진 → 주소 → 글자·종이), `drawFolderLook`(`:405`), `createFolderPicture`(`:435`), `previewFolderLook`(`:456`). 폴더 타일 단추 `썸네일 바꾸기`(`:497`, 맨 앞). `signatureOf`(`:552`)에 글자·이미지 | R1, R3, R4 |
| `src/gallery/thumbnail-editor.ts` | 수정 | 폴더 방식 `folder`(`:30`). 자동 글(`:163`), 폴더 색 묶음(`:237`), 이미지가 있을 때의 안내(`:265`). 폴더는 빈 글자·기본으로 적용 가능, 같은 값이면 쓰지 않음 | R2, R4 |
| `src/gallery/dock.ts` | 수정 | 폴더 타일·창의 동작 `thumb`(`:76`, `:88`), 057의 `color` 훅 지움. `windowPicture`(`:239`), 같은 창이 같은 폴더를 보이는 동안만 편집 유지(`:280`), `startEdit`(`:475`)가 폴더 창도 받음 | R1, R4 |
| `src/gallery/gallery.ts` | 수정 | `FolderLookStore` 열기, 저장소마다의 옮기기 기록 `Carrier`(`:254`, 색 `colorCarrier` `:277`은 `folderColorIds`(`has`는 저장소의 `has`), 글자·이미지 `lookCarrier` `:284`는 `folderLookIds`), `folderPhotoKey`(`:305`, `f:<id>`), 옮기기는 불러오기마다 앞의 것 뒤에(`:463`) `carryFolderLooks`(`:554`)가 저장소마다 `carryFolders`(`:568`, 옮기는 폴더는 옛 열쇠로, 다 옮기면 옮겨 간 열쇠로 기록), 이 PC의 적용 뒤 쓴 저장소만 `settleFolder`(`:604`, 이 폴더의 열쇠에서 옮겨 가려던 다른 폴더도 정함), `rememberFolders`(`:627`, 옮기지 못한 폴더는 옛 열쇠에 값이 남은 동안 옛 열쇠로)(ISSUE-001~007), `folderLookOf`(`:530`), `forgetFolderPhotos`(`:541`). 편집 종류 `folderThumb`(`:89`), 창 동작(`:365`), `openEditor`의 창 편집과 좁아질 때 포커스, 적용 뒤 바로 다시 그림(`:1863`), `startFolderEditor`(`:1996`, 글자·색은 `setText`(`:2032`), 그다음 사진), `folderLooks.onChange`(`:2850`). 057의 색 창 코드 지움 | R1~R5 |
| `src/gallery/folder-colors.ts` | 수정 | `colorMoves`(`:79`) 설명만(글자·이미지에도 따로 씀) | R5 |
| `src/gallery/photo-store.ts` | 수정 | `keys()`(`:127`) | R5 |
| `src/gallery/palette.ts` | 수정 | `폴더 모양` 라디오 묶음(`:119`, `:153`), 모양 바뀜 지켜보기 | R6 |
| `src/gallery/index.html` | 수정 | `#color-dialog` 지움, `#palette-shapes-label`·`#palette-shapes`(`:53`) | R1, R6 |
| `src/gallery/messages.ts` | 수정 | `settings.folderShape`·`shape.*`(`:22`), `color.moveFailed`(`:186`), `thumb.autoFolder`(`:257`), `thumb.folderColors`(`:261`), `thumb.folderLookNote`(`:262`). `dock.color`·`color.title`·`color.failed` 지움. 한국어·영어 | R8 |
| `src/gallery/gallery.css` | 수정 | 설정 패널의 모양(`:292`, `:444`), 독 미리 보기 크기 컨테이너(`:1410`), 글자·이미지(`:2169`), 독의 탭 자리(`:2235`), 모양(`:2247`, 평면 `:2255`, 주머니 `:2306`, 앞판 `:2343`, 상자 `:2369`, `:2392`), 창 아이콘(`:3226`), 목록 보기(`:3554`). 색 창 CSS 지움 | R3, R6, R7 |
| `tests/unit/folder-look-store.test.ts` | 생성 | 읽기, 다른 값, 항목 꼴, 바뀔 때만 쓰기, 주소 검사, 모르는 값, 상한, 다른 PC, 옮기기, 옮기기를 쓰는 동안 정하거나 지운 것은 그 뒤에 씀(`:182`, `:209`, `:237`), 그것마저 실패할 때(`:272`), 글자·색 한 차례(`:314`, `:339`), 쓰는 동안의 `has`(`:369`), 다른 PC의 바뀜은 그대로 보고 덮지 않음(`:398`), 실패한 옮기기를 저장된 대로(`:430`) | R5 |
| `tests/unit/folder-colors.test.ts` | 수정 | 색이나 글자·이미지가 있는 폴더 옮기기, 옮길 색이 없으면 쓰지 않음, 옮기기를 쓰는 동안 지우거나 정한 색은 그 뒤에 씀(`:170`, `:205`), 쓰는 동안의 `has`(`:233`, 다른 PC의 색 `:252`) | R5 |
| `tests/e2e/folder-looks.spec.ts` | 생성 | 독 편집(`:65`), 적용 규칙과 저장 공간이 찼을 때(`:189`), 폴더 창 편집과 좁힐 때 포커스(`:324`), 뜬 판(`:379`), 동기화·옮기기·읽지 못하는 값(`:416`), 한 저장소의 옮기기가 실패한 뒤 다시 함·그 뒤 적용·다른 폴더·이름 맞바꾸기·느린 쓰기·늦은 실패·색을 쓰지 못할 때 글자 되돌림·실패한 옮기기 뒤 빈 글자와 실패한 색(`:505`), 모양(`:730`), 네 모양 × 보기·독·창 맞춤과 폴더로 보임(`:805`), 영어(`:923`) | R1~R8 |
| `tests/e2e/folder-colors.spec.ts` | 수정 | 057의 색 창 시험을 편집기로 다시 씀 | R1, R4, R5 |
| `tests/e2e/folders.spec.ts`, `window-dock.spec.ts`, `folder-windows.spec.ts`, `palette.spec.ts` | 수정 | 폴더 타일 단추 수, 독 단추 이름과 편집기, 설정의 Tab 차례와 짧은 창 | R1, R6 |
| `tests/e2e/home.spec.ts` | 수정 | 고른 타일의 그림자 확인을 기다리며 봄(`:368`). 시험만의 시간 문제 | R10 |
| `docs/DECISIONS.md`, `docs/HANDOFF.md`, `docs/PRIVACY.md`, `docs/STORE.md` | 수정 | 064 절, 현재 상태·시험 수(단위 383, 브라우저 243)·다음 번호 065, 폴더 글자·주소 동기화와 사진·모양은 이 PC에만 | R9 |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄 | R9 |

## 설계와 달라진 점

- 이미지 폴더도 북마크 그림과 구별되게 했다. `주머니`·`상자`는 탭이 없어 앞판을 낮게 남기고, 독에서는 `기본`(글자·이미지일 때)과 `평면`이 그림 위에 탭 자리를 둔다. 다크 테마에서는 글자·이미지 폴더의 탭이 덮개 색이다(R3, 설계 "그리기"를 고침).
- `기본`의 자동(종이) 그림은 그대로이고, 글자·이미지 폴더만 위의 탭 자리와 탭 색을 받는다.
- 글자·색은 `fl`을 먼저 쓴다. 저장 공간이 모자라면 아무것도 바뀌지 않고, 색을 쓰지 못하면 글자를 되돌린다.
- 옮기기 기록을 저장소마다 둔다(색은 `folderColorIds`, 글자·이미지는 새 `folderLookIds`). 옮기기가 실패하면 그 저장소의 그 폴더만 다음 불러오기에서 다시 한다. 그 전에 이 PC에서 적용한 것이 남는다(ISSUE-001~007).
- 이 버전이 읽지 못하는 `fl` 값만 있는 폴더도 옮긴다.
- 폴더 창 편집 중 창이 좁아지면 포커스는 그 창의 첫 타일(없으면 닫기 단추)로 간다.
- 불러올 때마다 없어진 폴더의 사진을 지운다.
- 위 결정과 편집기 글, 모양의 치수, 설정 패널, 폴더가 다른 곳에서 지워졌을 때의 동작은 DESIGN "설계와 이유"에 더했다.
