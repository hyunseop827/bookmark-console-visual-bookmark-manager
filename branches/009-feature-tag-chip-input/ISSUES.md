# 009 ISSUES

## ISSUE-001 (권고) 결정 기록이 바뀐 태그 입력 동작을 따라가지 않음

- 상태: 수정됨
- 관련 R: 없음
- 위치: `docs/DECISIONS.md:55`, `docs/HANDOFF.md:51`
- 기대: 009의 동작(공백·쉼표·Enter로 칩, Backspace·`×`로 삭제, 바로 저장, 띄어쓰기 태그 없음)이 적혀 있고, 편집 규칙 위치에 `tag-editor.ts`가 있음
- 실제: DECISIONS.md는 007의 "쉼표로 구분해 입력" 그대로, HANDOFF.md "알아 둘 점"에 `tag-editor.ts` 없음
- 근거: DECISIONS.md는 구현 중 정한 동작을 한곳에 모은다고 스스로 밝히는 문서. 갱신 의무를 적은 규칙은 없어 권고
