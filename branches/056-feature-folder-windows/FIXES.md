# 056 FIXES

## ISSUE-001
- 수정: `src/gallery/gallery.ts` `openFromTile`에서 창 안의 수식 키·가운데 버튼 열기를 `openFolder(id, { fresh: true })`로 바꿔, 다른 창에 이미 열린 폴더도 늘 새 창. DESIGN R6에 적고 folder-windows.spec에 이미 열린 재즈를 Ctrl 두 번·가운데 버튼으로 열어 창 4개 시험을 더함. 커밋 d8d1831.

## ISSUE-002
- 수정: `src/gallery/folder-windows.ts`에서 갤러리 누르기를 pointerdown이 아니라 click(캡처, 갤러리 처리보다 먼저)에서 보고 더블클릭의 둘째 click(`detail` 2)은 뺌. 누르기가 옮긴 포커스(크롬이 창을 열 때 창 첫 단추로 옮기고 둘째 누르기가 갤러리 타일로 되돌림)는 활성을 바꾸지 않음(`pressing`). DESIGN R4·설계와 이유에 적고, 시험(고른 타일을 더블클릭해 연 창이 활성)을 더함. 커밋 d8d1831.

## ISSUE-003
- 수정: 창은 창 관리의 `close`로만 닫고, 그 자리에서 활성 창이었으면 남은 맨 앞 창을 활성으로 함. 닫을 때 크롬이 돌려주는 포커스 이동은 갤러리를 활성으로 만들지 않음(`closing`). 키보드로 닫으면 `windowClosed`가 포커스를 새 활성 창의 첫 타일(비었으면 닫기 단추)로, 남은 창이 없으면 갤러리 폴더 타일로 옮김. DESIGN R5·R7·설계와 이유를 맞추고, 시험(Esc·마우스로 닫은 뒤 다음 창 활성, 포커스, 다시 Esc)을 더함. 커밋 d8d1831.

## ISSUE-004
- 수정: `src/gallery/folder-window.ts` `save()`가 자기 자리가 없는 창(앞 창 기준으로 놓인 사본)일 때 기억된 자리를 그대로 두고 크게인지만 저장. DESIGN 설계와 이유에 적고, 사본 창 `크게`·되돌리기 뒤 `gallery.folderWindow`가 {기억된 자리, maximized true/false}인 시험을 더함. 커밋 d8d1831.

## ISSUE-005
- 수정: 갤러리를 창·독·설정 패널·대화 상자·알림이 아닌 곳 모두로 봄(타일 칸 둘레 여백 포함). DESIGN R4에 적고, 왼쪽 여백(20,300)·독 앞 틈을 누르면 갤러리 활성인 시험을 더함. 커밋 d8d1831.
