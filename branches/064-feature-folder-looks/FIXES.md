# 064 수정

## ISSUE-001

수정: 옮기기를 `carryFolderLooks`(`src/gallery/gallery.ts:539`)로 떼고, 불러오기마다 앞의 옮기기가 끝난 뒤에 하게 했다(`:448`, `carrying`). 옮기는 동안과 실패한 뒤에는 `holdColoredFolders`(`:262`)가 서 있어 `rememberColoredFolders`(`:559`)가 기록을 바꾸지 않는다. 옮긴 쪽 저장소나 다른 PC의 바뀜이 와도 같다. 다음 불러오기가 이것을 내리고 다시 옮긴다. 옮길 것이 없는 쪽은 옛 열쇠에 남은 것이 없어 아무것도 하지 않는다. 시험 `tests/e2e/folder-looks.spec.ts:505`는 `fl`과 `fc`를 차례로 실패하게 한다. 그 뒤 다른 바뀜이 와도 기록이 그대로이고, 다시 열면 글자와 색이 모두 새 열쇠로 옮겨지는지 본다. 고치기 전 코드에서는 이 시험이 실패한다(기록이 새 열쇠). DESIGN "저장", `docs/DECISIONS.md` 064, HANDOFF의 시험 수(브라우저 243)를 맞췄다. 커밋 c815d4c.

## ISSUE-002

수정: 기록 전체를 묶지 않고 폴더마다 다룬다. 이 PC에서 그 폴더에 이미지 주소나 글자·색을 적용하거나 `자동으로`를 하면 `settleFolderLook`(`src/gallery/gallery.ts:573`)이 그 폴더를 지금 열쇠로 기록한다. 그래서 옛 열쇠에 남은 것을 다시 옮기지 않고, 적용한 것이 남는다. 옮기는 중이었으면 그 옮기기의 결과로 기록을 바꾸지 않는다(`:540`의 `carryingFolders.delete`). 시험 `tests/e2e/folder-looks.spec.ts:505`의 "가" 부분은 실패 뒤 적용한 "가"가 다시 연 뒤에도 남는지 보고, 옛 열쇠에는 "노래"가 남는지 본다. c815d4c에서는 이 부분이 실패한다("노래"가 보임). 커밋 d737b08.

## ISSUE-003

수정: 기록을 막는 것은 옮기는 중인 폴더(`carryingFolders`, `:261`)와, 옮기지 못해 옛 열쇠에 남은 것이 있는 폴더뿐이다(`rememberColoredFolders`, `:586`). 다른 폴더의 기록은 그동안에도 바뀐다. 시험의 "책" 부분은 실패 뒤 공부에 적용한 "책"이 공부2로 바꿔도 따라가는지 본다. 커밋 d737b08.

## ISSUE-004

수정: 옮기기를 시작할 때 폴더마다 옮겨 갈 열쇠를 정해 두고(`:540`), 다 옮기면 그 열쇠로 기록한다. 그 사이 다음 불러오기가 열쇠를 또 바꿨으면, 기록은 옮겨 간 열쇠(값이 있음)를 지키고, 다음 옮기기가 이어 옮긴다. 시험의 마지막 부분은 `fl` 쓰기를 1초 늦춘 채 이름을 두 번 바꾼 뒤 글자가 하나만 있고 따라가는지 본다. 커밋 d737b08.

## ISSUE-005

수정: DESIGN "저장"(`branches/064-feature-folder-looks/DESIGN.md:59`~`:61`)과 `docs/DECISIONS.md` 064 옮기기에 고친 규칙을 적었다. 옮기는 동안 옛 열쇠를 지키고, 다 옮기면 옮겨 간 열쇠로 기록한다. 실패하면 옛 열쇠에 남은 것이 있는 동안 기록을 지킨다. 다른 폴더의 기록은 바뀐다. 이 PC에서 적용한 것이 남는다. 다른 PC가 새 자리에 쓴 값은 다시 옮길 때 덮인다. 같은 이름의 폴더 때문에 옮기지 않은 것도 같다. 커밋 d737b08.

## ISSUE-006

수정: 옮기기 기록을 저장소마다 둔다. `Carrier`(`src/gallery/gallery.ts:254`)를 쓰고, 색은 057의 `folderColorIds`(`colorCarrier`, `:277`), 글자·이미지 주소는 새 `folderLookIds`(`lookCarrier`, `:284`)다. `carryFolderLooks`(`:554`)는 저장소마다 `carryFolders`(`:568`)를 부른다. 그래서 한쪽만 실패하면 그 저장소만 다시 하고, 이미 옮긴 쪽은 다시 옮기지 않는다. 시험 `tests/e2e/folder-looks.spec.ts:505`에 두 부분을 더했다. 하나는 `fl` 쓰기가 실패하는 동안 이름을 한 번에 맞바꾼 뒤 다시 열면 각 폴더에 자기 글자와 색이 있는지 본다. 다른 하나는 쓰기가 늦을 때 두 번 이름 바꾸기다. 커밋 fc28187.

정정(ISSUE-012): fc28187에서 더한 시험은 `fl` 실패 중 이름 맞바꾸기와, 다시 맞바꾼 뒤 "다"를 적용하는 부분(ISSUE-007)이다. 느린 쓰기에서 두 번 이름 바꾸기는 d737b08에 이미 있었고, 기대 글자만 "가"에서 "다"로 바꿨다. 늦게 실패하는 쓰기에서 두 번 이름 바꾸기는 f4963fe에서 더했다.

## ISSUE-007

수정: `settleFolder`(`:604`)는 적용한 저장소에서만 그 폴더를 지금 열쇠로 정한다. 이미지 주소는 글자·이미지, 글자·색은 색과(글자를 쓰거나 지웠으면) 글자·이미지, `자동으로`는 둘 다다. 이때 다른 폴더가 이 열쇠에서 옮겨 가려고 지키던 것도 그 폴더의 지금 열쇠로 정해 옮기지 않는다. 그 자리의 값은 이제 이 폴더의 것이기 때문이다. 시험에는 실패 중에 이름을 다시 맞바꾸고, 쓰기를 살린 뒤 음악에 "다"를 적용하는 부분을 더했다. 다시 열어도 음악에 "다"가 남고, "다"는 한 곳에만 있으며, 공부에는 없는지 본다. DESIGN "저장"(`branches/064-feature-folder-looks/DESIGN.md:57`~`:62`)과 `docs/DECISIONS.md` 064에 적었다. 커밋 fc28187.

## ISSUE-008

수정: `docs/DECISIONS.md` 064의 옮기기 문장을 저장소마다의 기록에 맞게 다시 썼다. 앞부분의 "한쪽이라도 실패하면 기록을 바꾸지 않아"는 없앴다. 커밋 fc28187.

## ISSUE-009

수정: ISSUE-002의 위치는 d737b08의 `src/gallery/gallery.ts:560`(`carryingFolders.delete`)이 맞다. 그 코드는 이제 `carryFolders`(`:568`)의 `carrier.carrying.delete`다. 커밋 2ab69d5(기록 문서).

## ISSUE-010

수정: `FolderLookStore.move`(`src/storage/folder-look-store.ts:142`)가 쓰기 뒤에 옛 열쇠를 지울 때, 그 사이 이 PC에서 다시 정한 열쇠는 빼고 지운다. 옮기기가 실패해 되돌릴 때도 그 사이 정한 열쇠(옛 열쇠·새 열쇠)는 되돌리지 않는다. 단위 시험 `tests/unit/folder-look-store.test.ts:182`·`:208`은 옮기기의 쓰기를 붙잡아 둔 채 옛 열쇠나 새 열쇠에 글자를 정한다. 그리고 옮기기가 끝나거나 실패한 뒤에도 그 글자가 남는지 본다. 고치기 전 코드에서는 둘 다 실패한다. DESIGN "저장"과 `docs/DECISIONS.md` 064에 적었다. 커밋 f4963fe.

## ISSUE-011

수정: `docs/HANDOFF.md:13`을 "색이 057의 `folderColorIds`, 글자·주소가 `folderLookIds`로 저장소마다 따로 따라감(한쪽이 실패하면 그쪽만 다음 불러오기에서 다시 함)"으로 고쳤다. 단위 시험 수(372)도 맞췄다. 커밋 f4963fe.

## ISSUE-012

수정: 위 ISSUE-006 아래에 정정을 적었다. 늦게 실패하는 쓰기에서 두 번 이름 바꾸는 부분을 `tests/e2e/folder-looks.spec.ts:505`의 끝에 더했다. 다시 열면 글자가 마지막 열쇠로 옮겨지고, 색과 기록이 같으며, 글자는 한 곳에만 있는지 본다. 커밋 f4963fe.

정정(ISSUE-016): 위 정정 글과 이 수정 글은 a40a30f(기록 문서)에서 더했다. 시험은 f4963fe에서 더했다.

## ISSUE-013

수정: ISSUE-009 끝에 커밋(2ab69d5)을 적었다.

정정(ISSUE-016): 이 수정은 a40a30f(기록 문서)에서 했다.

## ISSUE-014

수정: 옮기기를 쓰는 동안 그 옮기기의 열쇠는 이 PC의 쓰기가 가져간다. `FolderLookStore`는 쓰는 중인 옮기기(`writing`)를 둔다. `set`(`src/storage/folder-look-store.ts:99`)은 옮기기를 쓰는 열쇠면, 이미 같아 보여도(옮기기로 비어 보이는 것을 지우는 경우 등) 쓰고 그 열쇠를 가져간다. `move`(`:147`)는 성공하면 가져간 옛 열쇠는 지우지 않는다. 실패하면 가져가지 않은 열쇠만 저장된 대로 다시 읽어 되돌린다. `FolderColorStore`도 같다. `set`(`src/storage/folder-color-store.ts:66`)은 옮기기를 쓰는 열쇠면 같은 값이어도 쓰고, `move`(`:83`)가 실패하면 색을 저장된 대로 다시 읽는다. 단위 시험 `tests/unit/folder-look-store.test.ts:235`는 옮기기를 쓰는 동안 옛 열쇠를 지우고, 옮기기가 실패하거나 성공한 뒤에도 비어 있는지 본다. `tests/unit/folder-colors.test.ts:170`은 색으로 같은 것을 본다. 고치기 전 코드에서는 둘 다 실패한다. DESIGN "저장"과 `docs/DECISIONS.md` 064에 적었다. 커밋 a3e1674.

## ISSUE-015

수정: 옮기기가 실패하면 되돌린 열쇠를 알린다(글자·이미지는 `onChange`의 열쇠, 색은 `onChange`). 그래서 갤러리가 바로 다시 그린다. 단위 시험 `tests/unit/folder-look-store.test.ts:235`는 실패 때 알림을 본다. `:269`는 일부만 쓰인 실패(쓰기는 되고 지우기가 실패)를 저장된 대로 읽는지 본다. 커밋 a3e1674.

## ISSUE-016

수정: ISSUE-012와 ISSUE-013 아래에 정정을 이어 적었다(이 커밋은 기록 문서).

정정(ISSUE-019): 이 수정의 커밋은 38e666f(기록 문서)다.

## ISSUE-017

수정: 쓰기 전에 열쇠를 붙잡는 방식(ISSUE-014의 수정)을 없앴다. 대신 저장소마다 쓰기를 하나씩 차례로 한다(`inTurn`, `src/storage/folder-look-store.ts:178`). 옮기기를 쓰는 동안 적용한 것은 옮기기가 끝난 뒤에 쓴다. 옮기기가 실패했으면 저장된 대로 다시 읽은 뒤에 쓴다. 그래서 그 적용이 실패해도 옮기기가 남긴 대로다. 성공한 옮기기는 옛 열쇠를 지웠고, 실패한 옮기기는 다음 불러오기에서 다시 한다. ISSUE-014의 경우(적용한 `자동으로`가 남음)도 그대로 지켜진다. 단위 시험은 이렇다.
- `tests/unit/folder-look-store.test.ts:272`: 옮기기 중 `자동으로`의 지우기가 실패하면, 옮기기가 실패했을 때 옛 열쇠의 글자가 저장된 대로 남는지, 성공했을 때 옛 열쇠가 지워졌는지 본다.
- `:182`·`:209`·`:237`: 옮기기 중의 적용이 그 뒤에 쓰이는지 보도록 바꿨다.

a3e1674의 store에서는 `:237`, `:272`와 색의 두 시험이 실패한다. DESIGN "저장"과 `docs/DECISIONS.md` 064에 적었다. 커밋 1d1b3c5.

## ISSUE-018

수정: 색 저장소도 `set`(`src/storage/folder-color-store.ts:69`)과 `move`(`:87`)를 하나씩 차례로 한다(`inTurn`, `:109`). 실패할 옮기기 중에 정한 색은 옮기기가 저장된 대로 다시 읽은 뒤에 쓴다. 그래서 옛 열쇠의 색이 남는다. 옮기기 직전에 정한 색은 옮기기보다 먼저 쓰이고, 옮기기는 그 색을 본다. 단위 시험 `tests/unit/folder-colors.test.ts:170`, `:205`를 더하거나 바꿨다. 커밋 1d1b3c5.

## ISSUE-019

수정: ISSUE-016 아래에 커밋(38e666f)을 이어 적었다. 커밋 0751807(기록 문서).

## ISSUE-020

수정: 글자·색의 글자 쓰기, 색 쓰기, 되돌리기를 글자 저장소의 한 차례 안에서 한다(`FolderLookStore.setText`, `src/storage/folder-look-store.ts:122`). 되돌릴 값은 누를 때가 아니라 그 차례가 시작될 때 저장돼 있던 값이다. 그래서 앞서 실패한 옮기기가 다시 읽어 둔 다른 폴더의 글자를 지우지 않는다. 편집기는 이것을 쓴다(`src/gallery/gallery.ts:2032`). 시험은 셋이다.
- 단위 `tests/unit/folder-look-store.test.ts:314`: 한 차례의 쓰기와, 색이 실패할 때 되돌리는 값(읽지 못하는 값 포함)을 본다.
- 단위 `:339`: 실패하는 옮기기를 쓰는 동안 옛 열쇠의 폴더에 글자·색을 적용하고 색 쓰기도 실패하면, 옛 열쇠에 "노래"가 남는지 본다.
- e2e `tests/e2e/folder-looks.spec.ts:505` 끝: 색 쓰기가 실패하면 글자가 되돌아가는지 본다.

DESIGN 편집기 절과 `docs/DECISIONS.md` 064에 적었다. 커밋 4c06685.

다시 수정(리뷰 A 8차에서 다시 열림): 글자를 비운 경우가 남아 ISSUE-022로 고쳤다. 커밋 2ff6afd.

## ISSUE-021

수정: ISSUE-019 끝에 커밋(0751807)을 적었다. 이 커밋은 기록 문서다.

## ISSUE-022

수정: 두 저장소의 `has`(`src/storage/folder-look-store.ts:94`, `src/storage/folder-color-store.ts:74`)는 쓰기를 하는 동안 그 쓰기 전의 상태로 답한다. 각 차례가 시작될 때 상태를 떠 두고(`inTurn`, 글자 `:226`, 색 `:119`), 끝나면 버린다. 이 PC 기록(`rememberFolders`)과 무엇을 옮길지(`carryFolders`)는 `has`로 판단한다(색은 `colorCarrier.has`를 `folderColors.has`로 바꿈). 그래서 지웠다가 되돌리는 중간 단계를 보고 다른 폴더를 기록에서 빼지 않는다. 단위 시험은 둘이다.
- `tests/unit/folder-look-store.test.ts:369`: 빈 글자와 실패한 색에서, 알림과 색 쓰기 동안 `has`가 계속 참인지 본다.
- `tests/unit/folder-colors.test.ts:233`: 색의 `has`를 본다.

e2e `tests/e2e/folder-looks.spec.ts:505`의 끝에 리뷰의 E4를 더했다. 공부의 옮기기가 실패한 뒤, 공부의 옛 이름이 된 음악에 빈 글자와 색을 적용하고 색 쓰기가 실패하게 한다. 다시 열면 공부9가 자기 글자를 받는지 본다. 4c06685에서는 이 시험이 실패한다(공부9에 글자 없음). 커밋 2ff6afd.

## ISSUE-023

수정: DESIGN 편집기 "쓰는 차례"와 `docs/DECISIONS.md` 064에 적었다. 되돌리기마저 실패하면 새 글자가 남고(색은 그대로) 상태 줄에 실패를 알리며, 다음 적용으로 바꿀 수 있다. 코드 설명(`setText`, `src/storage/folder-look-store.ts:127`)에도 적었다. 커밋 2ff6afd.

## ISSUE-024

수정: `setText`는 쓴 것이 있을 때만(저장된 값이 차례 시작 때와 다를 때만) 되돌린다. 단위 시험 `tests/unit/folder-look-store.test.ts:369`는 같은 글자와 실패한 색에서 쓰기가 없는지 본다. 커밋 2ff6afd.

## ISSUE-025

수정: 쓰기 전의 상태로 답하는 것을, 그 쓰기가 쓰는 열쇠로만 좁혔다. 글자 저장소는 `hold`가 쓰기·되돌리기·옮기기가 건드리는 열쇠만 떠 둔다. 색 저장소는 `write`가 바뀌는 열쇠만 떠 둔다. 다른 열쇠(다른 PC의 바뀜 포함)는 `has`(`src/storage/folder-look-store.ts:98`, `src/storage/folder-color-store.ts:78`)가 지금 상태로 답한다. 차례 안의 알림은 차례가 끝난 뒤 쓴 열쇠와 함께 한 번 보낸다(`inTurn`, 글자 `:255`, 색 `:125`). 그래서 갤러리가 지금 상태로 다시 기록한다. 시험은 둘이다.
- 단위 `tests/unit/folder-look-store.test.ts:398`: 글자를 쓰는 동안 다른 PC가 쓴 다른 열쇠가 바로 참으로 보이고 알려지는지 본다.
- 단위 `tests/unit/folder-colors.test.ts:252`: 색으로 같은 것을 본다.

2ff6afd에서는 둘 다 실패한다. DESIGN "저장"과 `docs/DECISIONS.md` 064에 적었다. 커밋 2b4b283.

## ISSUE-026

수정: `setText`(`src/storage/folder-look-store.ts:136`)는 이 차례가 실제로 쓴 것(`write`가 참을 돌려줌)이 아직 그대로일 때만 되돌린다. 같은 글자, 글자 없는 폴더의 빈 글자, 이미지 폴더의 빈 글자는 쓴 것이 없어 되돌리지 않는다. 색을 쓰는 동안 다른 PC가 같은 열쇠에 쓴 값도 덮지 않는다. 단위 시험 `tests/unit/folder-look-store.test.ts:398`은 세 경우(글자를 씀, 같은 글자, 빈 글자)에서 다른 PC의 값이 남는지 본다. 2ff6afd에서는 실패한다. DESIGN 편집기 절과 `docs/DECISIONS.md` 064에 적었다. 커밋 2b4b283.
