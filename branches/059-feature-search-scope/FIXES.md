# 059 FIXES

## ISSUE-001
- 수정: `src/gallery/gallery.ts` `searchToTiles`가 첫 결과의 `TILE_FOCUS`(북마크 링크 또는 폴더 여는 단추)를 눌러, 폴더 범위에서는 첫 폴더를 창으로 엶(포커스는 창의 첫 타일). DESIGN R3·검증 방법에 적고 e2e(`search-scope.spec` "Enter in the search field opens the first result, a folder too…")를 더함. 커밋 1c2120b.

## ISSUE-002
- 수정: `clearSearchOnEscape`가 검색어 유무를 `parseSearch`로 보아, 공백만이면 첫 Esc에 범위까지 전체로. DESIGN 설계와 이유·R6 검증 방법에 적고 e2e(중복 범위 + 공백 → Esc 한 번에 홈)를 더함. 커밋 1c2120b.

## ISSUE-003
- 수정: DESIGN 설계와 이유를 실제에 맞춤(그림 규칙만 `.cards` 안으로, 이름·편집 칸 규칙은 독이 복사하지 않아 그대로). 커밋 1c2120b.

## ISSUE-004
- 수정: 전체가 아닌 범위의 제목은 칩이 눌려 있어도 `범위 · ‘검색어’`(친 그대로)로 통일(`showSection`), DESIGN R3 문구에 적고 tags.spec에 `중복 · ‘#공부’` 확인을 더함. 커밋 1c2120b.

## ISSUE-005
- 수정: 폴더 범위에서 맞는 것이 없으면 "‘…’에 맞는 폴더가 없습니다."(`empty.noMatchFolders`, ko·en). DESIGN R3에 적고 home.spec·search-scope.spec 기대를 바꿈. 커밋 1c2120b.
