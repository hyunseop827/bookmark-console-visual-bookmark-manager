# 060 FIXES

## ISSUE-001
- 수정: 독 단추에서 연 색 창은 그 단추의 `data-action`을 기억했다가(`colorReturn`, `askFolderColor`), 닫힐 때 포커스가 없거나 닫힌 색 창 안에 남았으면 독의 같은 단추로 준다(`colorDialog`의 close). 크롬은 돌려줄 단추가 없으면 포커스를 닫힌 창의 견본에 그대로 둔다. 색을 저장해 다시 그릴 때는 `rememberFocus`가 맡는다(창은 전과 같고, 타일일 때도 독이 그 타일을 그대로 보이면 같은 단추로). `src/gallery/gallery.ts`. 시험 `window-dock.spec.ts` "any button chooses a window; 색 바꾸기 from the keyboard keeps focus on it; …"(창·갤러리 폴더 타일, 견본 Enter·Esc, 저장 뒤). DESIGN R5와 설계, IMPLEMENTATION 변경 표를 맞춤.

- 커밋: a955afb

## ISSUE-002
- 수정: 설계를 "어느 단추로 눌러도 고른다"로 바꾸고(창이 앞으로 오는 것이 어느 단추로나 되므로, 056) 코드를 맞춤. pointerdown의 왼쪽 단추 조건을 뺐다. 누르는 동안 크롬이 주는 포커스로는 고르지 않게 했다(`pressing`, 닫기 단추를 누르는 동안 닫힐 창이 비치지 않게). `src/gallery/dock.ts`. 시험: 같은 시험의 오른쪽·가운데 단추. DESIGN R1과 설계, IMPLEMENTATION 변경 표를 맞춤.

- 커밋: a955afb

## ISSUE-003
- 수정: `renameFolder`가 잘라 낸 새 이름을 `folder.title.trim()`과 비교한다(타일 안 이름 칸과 같음). `src/gallery/gallery.ts`. 시험: 같은 시험의 ` 공부 `. DESIGN 설계·R4를 맞춤.
- 커밋: a955afb

## ISSUE-004
- 수정: 0ms 타이머로 푸는 `pressing` 대신 pointerdown이 누른 요소(`pressedAt`)를 기억하고, 다음 focusin이 그 요소나 그것을 품은 요소로 가면 누르기가 준 포커스로 본다(어느 쪽이든 그 focusin에서 지움). 시간이 아니라 가는 곳으로 가리므로, 누른 바로 뒤 다른 곳으로 옮긴 포커스는 창을 고른다. 터치처럼 포커스가 뒤늦게 와도 같다. `src/gallery/dock.ts`. 시험 `window-dock.spec.ts` "other bookmarks offer only color and close; …"에 갤러리 타일을 누른 바로 뒤 창의 크게 단추로 포커스 5번. DESIGN 설계·R2 검증, IMPLEMENTATION 변경 표를 맞춤.
- 커밋: f988162
