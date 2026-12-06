# 046 ISSUES

## ISSUE-001 (차단) 폴더 창에서 바꾼 폴더 이름이 다시 그린 뒤 포커스를 바깥 목록에 빼앗김
- 상태: 확인됨
- 관련 R: R3
- 위치: `src/gallery/gallery.ts:1144`(폴더 저장 뒤 `delete card.dataset.signature`), `src/gallery/gallery.ts:573`(`rememberFocus` 복원의 `tileOf(id, kind)`)
- 기대: `폴더` 카테고리(바깥에도 재즈가 보임)에서 음악 폴더 창을 열고 창 안 재즈에서 F2 → `블루스` → Enter 하면 다시 그린 뒤에도 포커스가 폴더 창의 블루스 타일에 남음(R3 "편집한 그 목록의 타일을 먼저 찾는다").
- 실제: 저장 직후에는 창 타일에 있으나 약 0.8초 뒤 onChanged로 다시 그리면 `#cards`의 블루스 `folder-open`으로 옮겨 감(`BUTTON.card-link folder-open in cards 블루스`).
- 근거: signature를 지워 창 타일이 새로 만들어지고, 복원이 기억한 목록을 먼저 찾지 않고 문서의 첫 타일을 잡음. 북마크(M1)는 창에 남음. R3 검증 방법에 이 경우가 없음.

## ISSUE-002 (차단) 태그 없음에서 태그를 붙여 빠진 타일의 포커스가 다른 목록(폴더 창)으로 감
- 상태: 확인됨
- 관련 R: R4
- 위치: `src/gallery/gallery.ts:579`(`rememberFocus` 복원의 `?? tileOf(id, kind)`), `:1181`(편집 끝의 같은 대체)
- 기대: 음악 창을 열고 `태그 없음`으로 바꿈(목록 [M1, J1, A, B, C], 창은 열린 채), 바깥 M1에 포커스 → 독 `태그` → `정리 ` → Enter 하면 `#cards`의 J1(같은 목록의 같은 자리).
- 실제: 폴더 창의 M1.
- 근거: 기억한 목록에서 타일을 못 찾으면 같은 자리 타일 전에 문서 전체의 `tileOf`로 넘어가 폴더 창 타일이 잡힘. 11c2f0c에도 있던 동작.

## ISSUE-003 (권고) 함수 설명이 엉뚱한 함수에 붙음
- 상태: 확인됨
- 관련 R: R3, R4
- 위치: `src/gallery/gallery.ts:553-560`
- 기대·실제: `rememberFocus`의 JSDoc이 그 함수 위에 있어야 하는데 `tileIn`이 사이에 끼어 `tileIn` 위에 설명이 둘, `rememberFocus`에는 없음.
- 근거: c5f9bb4 diff.

## ISSUE-004 (권고) IMPLEMENTATION.md의 줄 번호가 6줄 밀림
- 상태: 확인됨
- 관련 R: R1~R5
- 위치: `branches/046-feature-edit-flow/IMPLEMENTATION.md:7`
- 기대·실제: 표의 `:904`, `:1121`, `:1295`, `:1437`이 c5f9bb4에서는 `:910`, `:1127`, `:1301`, `:1443`.
- 근거: 두 커밋의 `grep -n` 비교.
