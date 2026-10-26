# 015 FIXES

## ISSUE-001
반박: `docs/HANDOFF.md`는 다음 창이 `main`에서 읽는 인계 문서라, 병합된 뒤의 상태로 쓴다. 이 작업 브랜치는 리뷰를 마치면 바로 병합하도록 사용자가 맡겼고("이후 알아서 붙이고"), 013도 같은 방식으로 병합 뒤 상태를 적었다. 브랜치에서 미리 "병합 전"으로 적으면 병합 뒤 `main`에서 틀린 문서가 되고, 고치려면 병합 뒤 커밋이 하나 더 필요하다.

## ISSUE-002
수정: `joinFolderIcon`이 이름을 `trimBlank`로 보고 공백·보이지 않는 글자뿐이면 이모지만 쓴다(`src/gallery/folder-icon.ts` `joinFolderIcon`). 단위 시험에 ZWSP·한글 채움 문자 경우를 더함(`tests/unit/folder-icon.test.ts`). `DESIGN.md` R8과 설계와 이유를 맞춤. 커밋 c9c667b.

## ISSUE-003
수정: `U+FE0E`가 붙은 글자는 아이콘으로 보지 않는다(`src/gallery/folder-icon.ts` `isEmoji`, `TEXT_LOOK`). 단위 시험에 `🎵︎ 음악`을 더함. `DESIGN.md` R1과 설계와 이유, `docs/DECISIONS.md` 015 절을 맞춤. 커밋 c9c667b.

## ISSUE-004
수정: 판이 자기 안에서 버튼·입력 칸이 아닌 곳의 mousedown 기본 동작을 막아, 포커스가 판 밖으로 나가 닫히지 않게 함(`src/gallery/icon-picker.ts`의 `mousedown` 처리). 브라우저 시험에 경고 문구와 칸 사이 틈 누름을 더함(`tests/e2e/folder-icon.spec.ts`). `DESIGN.md` R6과 설계와 이유를 맞춤. 커밋 9880796.

## ISSUE-005
수정: 빈 칸 판정을 `trimBlank`로 바꿔, 공백·보이지 않는 글자만인 칸의 Enter는 경고 없이 아무것도 하지 않음(`src/gallery/icon-picker.ts` submit 처리). 브라우저 시험에 빈 칸·공백·ZWSP·한글 채움 문자를 더함. `DESIGN.md` R11을 맞춤. 커밋 9880796.

## ISSUE-006
수정: `DESIGN.md` 설계와 이유의 줄 번호를 함수 이름(`folder-icon.ts`의 `joinFolderIcon`)으로 바꿔, 목록이 바뀌어도 어긋나지 않게 함. 기록 폴더 안 문서만 고침.
