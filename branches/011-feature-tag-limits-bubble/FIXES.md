# 011 FIXES

## ISSUE-001

수정: `src/gallery/tag-editor.ts`에서 말풍선 위치 계산을 `placeBubble`로 빼고, 칩이 바뀔 때(`setTags`)마다 말풍선이 떠 있으면 다시 놓음. e2e "the warning bubble shows above the box"에 상자가 커지고 줄 때 시험 더함(고치기 전 코드에서 실패 확인). DESIGN.md 설계와 이유에 한 줄. 커밋 f390cac.

## ISSUE-002

수정: `src/storage/metadata-store.ts`의 `applySnapshot`에서 저장 예약을 처음 불러올 때(`!wasReady`)나 정리한 것이 있을 때만 하도록 되돌림. 단위 시험 "a remote save with nothing to clean does not push back the save of local edits" 더함. DESIGN.md 설계와 이유에 이유. 커밋 f390cac.
