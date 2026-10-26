# 011 FIXES

## ISSUE-001

수정: `src/gallery/tag-editor.ts`에서 말풍선 위치 계산을 `placeBubble`로 빼고, 칩이 바뀔 때(`setTags`)마다 말풍선이 떠 있으면 다시 놓음. e2e "the warning bubble shows above the box"에 상자가 커지고 줄 때 시험 더함(고치기 전 코드에서 실패 확인). DESIGN.md 설계와 이유에 한 줄. 커밋 f390cac.

## ISSUE-002

수정: `src/storage/metadata-store.ts`의 `applySnapshot`에서 저장 예약을 처음 불러올 때(`!wasReady`)나 정리한 것이 있을 때만 하도록 되돌림. 단위 시험 "a remote save with nothing to clean does not push back the save of local edits" 더함. DESIGN.md 설계와 이유에 이유. 커밋 f390cac.

## ISSUE-003

수정: `tests/e2e/tags.spec.ts`의 "the warning bubble shows above the box"에서 줄어드는 부분을, 경고를 새로 띄우지 않고 Backspace로 칩을 지워 상자가 준 뒤 말풍선이 내려왔는지(위치가 아래로, 상자와 간격 0 이상 20 미만) 재도록 바꿈. 줄 때만 다시 놓지 않는 코드로 바꿔 돌리면 그 줄(711행)에서 실패함을 확인. 커밋 0f8a011.
