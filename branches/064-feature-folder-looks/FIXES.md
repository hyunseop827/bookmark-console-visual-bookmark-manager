# 064 수정

## ISSUE-001

수정: 옮기기를 `carryFolderLooks`(`src/gallery/gallery.ts:539`)로 떼고, 불러오기마다 앞의 옮기기가 끝난 뒤에 하게 했다(`:448`, `carrying`). 옮기는 동안과 실패한 뒤에는 `holdColoredFolders`(`:262`)가 서 있어 `rememberColoredFolders`(`:559`)가 기록을 바꾸지 않는다. 옮긴 쪽 저장소나 다른 PC의 바뀜이 와도 같다. 다음 불러오기가 이것을 내리고 다시 옮긴다. 옮길 것이 없는 쪽은 옛 열쇠에 남은 것이 없어 아무것도 하지 않는다. 시험 `tests/e2e/folder-looks.spec.ts:505`는 `fl`과 `fc`를 차례로 실패하게 한다. 그 뒤 다른 바뀜이 와도 기록이 그대로이고, 다시 열면 글자와 색이 모두 새 열쇠로 옮겨지는지 본다. 고치기 전 코드에서는 이 시험이 실패한다(기록이 새 열쇠). DESIGN "저장", `docs/DECISIONS.md` 064, HANDOFF의 시험 수(브라우저 243)를 맞췄다.
