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

## ISSUE-006
- 수정: `src/gallery/folder-windows.ts` `close`가 창을 닫은 뒤 그 창을 목록에서 찾아 빼고(`indexOf` 뒤), 닫는 동안(`closing`)의 focusin은 창을 앞으로 올리지 않게 함. DESIGN 설계와 이유에 적고, 시험(음악 창에서 Cmd로 연 재즈를 닫으면 음악이 활성·Esc로 닫힘, 음악·재즈·공부에서 재즈를 닫으면 공부가 맨 앞·활성)을 더함. 커밋 d668ff0.

## ISSUE-007
- 수정: 갤러리 누르기를 포인터로 한 번 누른 click(`detail === 1`)만으로 봄(페이지가 부른 `click()`은 detail 0). DESIGN 설계와 이유에 적고, 시험(창 활성에서 독 `지우기`로 갤러리 타일 단추를 눌러도 창 활성 유지)을 더함. 커밋 d668ff0.

## ISSUE-008
- 수정: `src/gallery/gallery.ts` `wireWindow`에서 경로에도 `auxclick`을 붙임. DESIGN R6에 "타일이나 경로 단계"를 적고, 시험(경로 단계 가운데 버튼 → 새 창)을 더함. 커밋 d668ff0.

## ISSUE-009
- 수정: `src/gallery/folder-window.ts` `place()`가 열 때마다 이 PC가 기억한 자리를 다시 읽고, `save()`는 이번에 앞 창 기준으로 놓인 창(`placed`)이면 기억된 자리를 씀. DESIGN 설계와 이유에 적고, 시험(같은 페이지에서 사본을 옮기고 둘 다 닫은 뒤 다시 연 처음 창이 옮긴 자리)을 더함. 커밋 d668ff0.

## ISSUE-010
- 수정: DESIGN 설계와 이유의 끌기 문장을 실제대로 바꿈("갤러리 타일을 끌어 창에 놓는 것은 갤러리 누르기가 아니다(끌기에는 click이 없음): 활성은 그대로"). 커밋 d668ff0.

## ISSUE-011
- 수정: `src/gallery/folder-windows.ts`의 focusin 규칙에 "독·설정 패널·대화 상자·알림에서 옮겨 온 포커스(`relatedTarget`)는 갤러리를 활성으로 만들지 않음"을 더함(누르는 시간과 상관없음). DESIGN 설계와 이유에 적고, 시험(창 활성에서 독 `이름 바꾸기`를 150ms 눌러 갤러리 타일 입력란이 열려도 창 활성 유지)을 더함. 커밋 fc9893e.

## ISSUE-012
- 수정: DESIGN 설계와 이유에 "자기 자리가 있는 창의 `크게`·되돌리기는 그 창의 자리와 크게인지를 기억한다(마지막으로 만진 창의 자리가 다음에 처음 열 자리)"를 더함(동작은 그대로). 커밋 fc9893e.

## ISSUE-013
- 수정: 코드를 R4에 맞춤. `src/gallery/folder-windows.ts`가 Tab·Shift+Tab 직후의 포커스 이동은 사람이 옮긴 것으로 보아(`tabbing`), 독·설정 패널·대화 상자·알림에서 왔어도 갤러리를 활성으로 함. 그것들이 동작하며 옮긴 포커스(독 `이름 바꾸기`·`태그` 입력란, 독 Esc, 설정 닫기)만 활성을 바꾸지 않음. DESIGN R4·설계와 이유, IMPLEMENTATION 7줄을 이 규칙으로 맞추고, 시험(사본 창만 열려 활성일 때 독 첫 단추에서 Shift+Tab → 갤러리 활성, Esc로 창이 닫히지 않음)을 더함. 커밋 6598417.

## ISSUE-014
- 수정: focusin 규칙을 "사람이 옮긴 포커스만"으로 좁힘. `src/gallery/folder-windows.ts`: 갤러리로 오는 포커스는 Tab·Shift+Tab 직후이거나 앞 포커스(`relatedTarget`)가 갤러리·창 안일 때만 갤러리를 활성으로 하고, 독·설정·대화 상자·알림에서 오거나 앞 포커스가 없던 이동(단축키 창이 닫히며 `설정` 단추로 돌아감 등)은 활성을 바꾸지 않음. DESIGN R4·설계와 이유, IMPLEMENTATION 7줄을 맞추고, 시험(창 활성에서 T → `단축키` → `닫기` 뒤에도 창 활성)을 더함. 커밋 2484c73.
