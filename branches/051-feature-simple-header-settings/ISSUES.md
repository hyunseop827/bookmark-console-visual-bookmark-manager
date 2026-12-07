# 051 ISSUES

## ISSUE-001 (차단) 설정 패널에서 연 단축키 창을 닫으면 포커스가 사라짐
- 상태: 수정됨
- 관련 R: R3, R6
- 위치: `src/gallery/palette.ts:192-193`(단축키 줄을 누르면 `close(false)`), `src/gallery/index.html:409`(`#shortcuts-button`이 패널 안)
- 기대: 창을 닫으면 연 쪽의 보이는 컨트롤로 포커스가 돌아옴(main은 머리글 `단축키` 단추가 보였으므로 표준 dialog 복원으로 그 단추로 돌아왔을 것, main에서 실행하지는 않음).
- 실제: 키보드로 `설정` → `단축키 보기·바꾸기` Enter → Esc 하면 activeElement가 BODY, Tab을 눌러도 BODY. `?`로 연 경우는 `#palette-button`으로 돌아옴.
- 근거: focus051.spec.ts("FOCUS after Esc BODY", "FOCUS after Esc+Tab BODY"). 이번 변경으로 생긴 동작이고 설계와 이유에 없음.

## ISSUE-002 (권고) 문서가 바뀐 동작과 맞지 않음
- 상태: 수정됨
- 관련 R: 없음
- 위치: `docs/HANDOFF.md:46` "없으면 안내 글(050부터 라이브러리 통계는 머리글 상태 줄로)", `src/gallery/dock.ts:3-4`·`:90` 주석, HANDOFF "2026-12-06 기준"
- 기대·실제: 지금은 아이콘만, 머리글에도 통계가 없음.
- 근거: 문서 대조.

## ISSUE-003 (권고) 쓰지 않는 코드가 남음
- 상태: 수정됨
- 관련 R: 없음
- 위치: `src/gallery/gallery.css:462` `.gallery-count`, `:2183` `.tool-shortcuts`, `src/gallery/dock.ts:59` `percent()`(`tests/unit/rail.test.ts`만 씀)
- 기대·실제: 쓰는 곳이 없음.
- 근거: grep.

## ISSUE-004 (권고) 끄는 타일에 상자가 남음
- 상태: 수정됨
- 관련 R: R4
- 위치: `.tile--dragging`(`gallery.css:1838-1852`)
- 기대·실제: 끄는 동안 자식은 숨지만 새 상자 배경·테두리가 보여 빈칸 점선 안팎으로 상자가 겹침. DESIGN에 없음.
- 근거: 계산된 스타일(화면으로는 보지 않음).
