# 026 ISSUES

## ISSUE-001 (권고) 지운 아이콘 기능을 가리키는 주석이 남음
- 상태: 확인됨
- 관련 R: R2
- 위치: src/gallery/render.ts:79, src/gallery/thumbnail-editor.ts:1
- 기대·실제: 지운 아이콘 버튼·판을 말하지 않아야 하나 남음.
- 근거: git grep 결과.

## ISSUE-002 (권고) R4 "입력한 그대로"와 달리 앞뒤 공백이 잘림
- 상태: 확인됨
- 관련 R: R4
- 위치: DESIGN.md R4, src/gallery/inline-edit.ts:82
- 기대·실제: `"  ⭐  "` → `"⭐"`로 저장. 006부터의 동작.
- 근거: R4 문구나 설계와 이유에 "앞뒤 공백은 자름"을 적으면 맞음.
