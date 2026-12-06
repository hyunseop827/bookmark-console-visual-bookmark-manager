# 046 ISSUES

## ISSUE-001 (차단) 폴더 창에서 바꾼 폴더 이름이 다시 그린 뒤 포커스를 바깥 목록에 빼앗김
- 상태: 수정됨
- 관련 R: R3
- 위치: `src/gallery/gallery.ts:1144`(폴더 저장 뒤 `delete card.dataset.signature`), `src/gallery/gallery.ts:573`(`rememberFocus` 복원의 `tileOf(id, kind)`)
- 기대: `폴더` 카테고리(바깥에도 재즈가 보임)에서 음악 폴더 창을 열고 창 안 재즈에서 F2 → `블루스` → Enter 하면 다시 그린 뒤에도 포커스가 폴더 창의 블루스 타일에 남음(R3 "편집한 그 목록의 타일을 먼저 찾는다").
- 실제: 저장 직후에는 창 타일에 있으나 약 0.8초 뒤 onChanged로 다시 그리면 `#cards`의 블루스 `folder-open`으로 옮겨 감(`BUTTON.card-link folder-open in cards 블루스`).
- 근거: signature를 지워 창 타일이 새로 만들어지고, 복원이 기억한 목록을 먼저 찾지 않고 문서의 첫 타일을 잡음. 북마크(M1)는 창에 남음. R3 검증 방법에 이 경우가 없음.
