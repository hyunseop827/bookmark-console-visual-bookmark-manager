# 040 ISSUES

## ISSUE-001 (권고) 독의 폴더 경로 표시가 일관되지 않음

- 상태: 확인됨
- 관련 R: R6
- 위치: `src/gallery/gallery.ts`의 `startDock` `describe` 폴더 분기(`folderTrail(...).slice(0, -1)`)
- 기대·실제: 기대 — 북마크(`item.folderPath`, `북마크바` 포함)와 같은 방식의 폴더 경로. 실제 — 북마크바 바로 아래 폴더는 경로가 빈 값이라 줄이 숨고, 그 아래 폴더는 북마크바를 빼고(`음악`), 다른 북마크 아래 폴더는 `다른 북마크`부터 보임.
- 근거: `folderTrail`이 barId에서 멈추고 바 자신을 뺌(`src/gallery/bookmarks.ts:71`). 실행 결과 경로 빈 값.

## ISSUE-002 (권고) 휠 버튼을 누르면 포커스가 `전체`로 감

- 상태: 확인됨
- 관련 R: R4
- 위치: `gallery.ts` `renderTagBar`의 포커스 되살리기
- 기대·실제: 기대 — ‹ ›를 눌러도 포커스가 엉뚱한 곳으로 가지 않음. 실제 — 마우스로 누르면 버튼에 포커스가 가고, 다시 그릴 때 레일 안 포커스라 `전체`로 넘어감(그다음 방향키가 `전체`에서 시작).
- 근거: 실행 결과 `focus 전체`.

## ISSUE-003 (권고) 이름 없는 폴더의 경로 표기가 북마크와 폴더에서 다름

- 상태: 철회
- 관련 R: R6
- 위치: `src/gallery/gallery.ts:206`(북마크 쪽 `item.folderPath.join(' › ')`)
- 기대·실제: 기대 — ISSUE-001의 "같은 방식". 실제 — 그 폴더 안 북마크의 독 경로 `북마크바 › L1 ›  › L3`(빈 칸), 같은 폴더의 독 경로 `북마크바 › L1 › 이름 없는 폴더`.
- 근거: 북마크 쪽은 `flattenBookmarks`의 원래 제목, 폴더 쪽은 `folderName`.

## ISSUE-004 (권고) 마우스로 ‹ ›를 누른 뒤에는 방향키가 레일에서 움직이지 않음

- 상태: 철회
- 관련 R: R4
- 위치: `src/gallery/gallery.ts:1288`(`moveBetweenCategories`가 `.rail-category, .tag-chip`만 받음)
- 기대·실제: 기대 — 버튼에서도 방향키가 이어짐. 실제 — ArrowRight를 눌러도 포커스가 버튼에 남고 아무 일도 없음.
- 근거: 실행 결과. 버튼은 tabIndex -1이라 키보드만 쓰는 사람에게는 영향 없음.
