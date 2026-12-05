# 036 FIXES

## ISSUE-001

- 수정: Esc를 패널의 keydown 대신 문서 캡처 단계 리스너로 받아, 패널이 열려 있으면 포커스 위치와 상관없이 닫고 전파를 막음(`src/gallery/palette.ts:208`). 패널 안을 누르는 것은 폴더 패널의 빈 곳 누르기 닫기에서 뺌(`src/gallery/gallery.ts:513`, 제목을 누르면 폴더 패널이 닫히던 원인). 시험: palette.spec "Escape closes the palette wherever focus is…". 커밋 d7cc806.

## ISSUE-002

- 수정: `place()`가 패널 높이를 버튼 아래에서 창 아래 16px까지(최소 120px)로 정함(`src/gallery/palette.ts:171`), CSS의 `max-height: calc(100vh - 120px)`를 `calc(100vh - 32px)`로(값은 JS가 덮어씀). 시험: palette.spec "in a short window…"(360×500·360×600·600×450). 커밋 d7cc806.

## ISSUE-003

- 수정: 고른 뒤 열어 두는 것은 설계와 이유에 적음(견줘 보기용). Tab으로 포커스가 패널·버튼 밖으로 나가면 닫도록 고치고(`src/gallery/palette.ts:222` focusout), 설계와 이유·R1에 적음. 시험: palette.spec "the palette stays open while choosing, and closes when Tab leaves it". 커밋 d7cc806.

- 다시 하는 리뷰(2차)에서 Shift+Tab으로 버튼을 거쳐 나가면 닫히지 않는다고 다시 열림. 수정: 같은 focusout 처리를 버튼에도 걺(`src/gallery/palette.ts:223`~`:228`). 시험: 같은 시험에 Shift+Tab 두 번(버튼에서는 열림, 그 밖으로 나가면 닫힘)을 더함. 커밋 808d7b6.

- 다시 하는 리뷰(3차)에서 패널 뒤에 포커스 받을 것이 없을 때(타일 0개) Tab으로 페이지 밖으로 나가도 닫히지 않는다고 다시 열림(`relatedTarget`이 null인 경우를 모두 패널 안 누르기로 다룸). 수정: 패널 안 pointerdown을 기억해(`pressInside`), null이면 그 누르기일 때만 열어 두고 그 밖은 닫음(`src/gallery/palette.ts:222`~`:234`). DESIGN 설계와 이유에 페이지 밖으로 나가면(창 바꾸기 포함) 닫는다고 적음. 시험: palette.spec "Tab past the palette closes it even with nothing after it on the page". 커밋 ac2c5aa.

## ISSUE-004

- 수정: `docs/HANDOFF.md` 배경(034) 줄을 "팔레트(036)의 배경에 `테마` 묶음으로 나옴"으로. 커밋 d7cc806.
