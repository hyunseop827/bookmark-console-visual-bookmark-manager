# 059 ISSUES

## ISSUE-001 (차단) 폴더 범위에서 검색창 Enter가 아무 일도 하지 않음
- 상태: 확인됨
- 관련 R: R3
- 위치: `src/gallery/gallery.ts:1915`(`searchToTiles`가 `a.card-link`만 찾음. 폴더 타일의 여는 단추는 `button.card-link.folder-open`, `render.ts:266`)
- 기대·실제: 047 규칙대로(gallery.ts:1913 주석 "Enter opens the first (best) result, as Enter on it would", HANDOFF "검색창 Enter로 첫 결과 열기") 첫 결과 폴더의 창이 열려야 함. 폴더 범위에 "재즈"를 넣고 Enter를 누르면 창 0개, 포커스는 검색창, 새 탭 0. 같은 타일에서 Enter를 누르면 창이 열림.
- 근거: 폴더가 검색 결과가 된 것은 이 작업이 처음이고, DESIGN에 이 동작이 없음.

## ISSUE-002 (차단) 공백만 있을 때 Esc
- 상태: 확인됨
- 관련 R: R6
- 위치: `src/gallery/gallery.ts:1901`(`search.value !== ''`)
- 기대·실제: R6 "검색어가 있으면 검색어부터, 없으면 범위를 전체로". 이 앱은 공백만이면 검색어가 없다고 봄(전체 범위에 공백만 있으면 홈, × 없음, 제목도 범위 제목). 첫 Esc에 범위가 전체로 바뀌어야 하나, 태그 없음 범위에 "   "를 넣고 Esc를 누르면 보이지 않는 공백만 지워지고 범위·×·제목은 그대로, 두 번째 Esc에서야 홈.
- 근거: 경계 값 B3·B4.

## ISSUE-003 (차단) 기록 문서가 실제 변경과 다름
- 상태: 확인됨
- 관련 R: R1
- 위치: `DESIGN.md:30`, `IMPLEMENTATION.md:24`
- 기대·실제: DESIGN은 "편집 칸·이름 크기" 규칙도 `.cards` 안으로 좁힌다고 적었으나, gallery.css:2599, 2614(`.card-title`), 2722~2723, 2731, 2748~2749(`.card-rename`, `.card-tags-form`, `.card-thumb-editor`)는 그대로인데 IMPLEMENTATION은 "설계와 달라진 점: 없음".
- 근거: 동작 영향은 없음(독은 그림만 복사). DESIGN 문구나 IMPLEMENTATION "달라진 점"을 실제에 맞추면 됨.

## ISSUE-004 (권고) 칩이 눌린 채 다른 범위로 가면 제목 표기가 R3과 다름
- 상태: 확인됨
- 관련 R: R3
- 위치: `src/gallery/gallery.ts:1050~1051`
- 기대·실제: R3 문구로는 전체가 아닌 범위의 제목이 `범위 · ‘검색어’`이나, 칩을 누른 뒤 범위를 바꾸면 `중복 · #공부`(따옴표 없음).
- 근거: R3 문구를 고치거나 표기를 통일하면 됨.

## ISSUE-005 (권고) 폴더 범위에서 맞는 것이 없을 때 안내 글이 '북마크'라고 함
- 상태: 확인됨
- 관련 R: R3
- 위치: `src/gallery/gallery.ts`의 `applyFilter`, `messages.ts` `empty.noMatch`
- 기대·실제: "‘M1’에 맞는 북마크가 없습니다." 폴더를 찾는 중인데 '북마크'라고 함. home.spec이 이 글을 그대로 확인함.
- 근거: 경계 값 B2.

## ISSUE-006 (차단) 북마크가 0개이면 폴더 범위에서 맞는 것이 없다는 안내가 숨음
- 상태: 수정됨
- 관련 R: R3
- 위치: `src/gallery/gallery.ts:1009`(`const empty = terms.length > 0 && shown === 0 && items.length > 0 && …`)
- 기대·실제: 폴더 범위에 폴더가 있고(빈 범위가 아님) 맞는 것이 없으면 "‘…’에 맞는 폴더가 없습니다."(DESIGN R3). 북마크가 0개이면 폴더 타일이 있어도 안내가 숨고 빈 화면, 낭독기는 "폴더 2개 중 0개"(N7).
- 근거: `items.length > 0`은 main에서 검색이 늘 북마크만 대상이던 때의 조건(main gallery.ts:965). 059에서 폴더 범위 검색이 생겨 북마크 없이도 타일(새 프로필의 "기타 북마크" 포함)이 있게 됨. 이 작업으로 새로 생긴 경로이고 시험에 없는 경계 값(0개).

## ISSUE-007 (권고) R3의 "검색창 Enter는 첫 결과를 연다"의 뜻이 모호함
- 상태: 수정됨
- 관련 R: R3
- 위치: `DESIGN.md:19`, `src/gallery/gallery.ts:1915`
- 기대·실제: DESIGN의 "결과" 정의(R4: 범위가 전체가 아니거나 검색어가 있을 때)로 읽으면 폴더·태그 없음 범위에서 검색어가 없을 때도 첫 타일이 열려야 하나, 아무것도 하지 않음(E4·E5·E8). `searching`(검색어가 있을 때)만 봄.
- 근거: main(054 카테고리)에서도 같은 동작이고 047 규칙과도 맞으므로 동작을 바꿀 일은 아님. R3 문구에 "검색어가 있을 때"를 적어 뜻을 정하길 권함.

