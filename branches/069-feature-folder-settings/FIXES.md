# 069 FIXES

## ISSUE-001

- 수정: 자리 모양과 클립보드에서 첫 글자와 글자 모양의 아래 여백을 0으로(`src/gallery/gallery.css:2299`). 커밋 ba57862(ISSUE-002~004도).

## ISSUE-002

- 수정: 자리 안 폴더의 표시에 `display: block`(`src/gallery/gallery.css:2316`, 무게는 이미 더 큼). `tests/e2e/folder-looks.spec.ts`의 069 시험이 격자 안의 격자 폴더에 표시가 보이는지 확인.

## ISSUE-003

- 수정: 폴더 그림을 그리는 부분을 `drawFolderPicture`(`src/gallery/render.ts:451`)로 떼어, 미리 보기는 사본에 그대로 다시 그림(`src/gallery/gallery.ts:2111`). 표지 이미지의 load가 사본에 붙음.

## ISSUE-004

- 수정: 글자·이미지일 때의 몸통 규칙을 모양별 몸통 규칙보다 무겁게(`src/gallery/gallery.css:2337`).
