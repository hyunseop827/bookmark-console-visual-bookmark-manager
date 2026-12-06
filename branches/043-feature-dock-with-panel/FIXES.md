# 043 FIXES

## ISSUE-001

- 수정: 독이 고른 타일의 목록(`#cards`·`#folder-cards`)을 함께 기억하고(`dock.ts` `chosenList`·`isChosen`), 그 목록에서 먼저 찾음. 타일 버튼의 편집기도 누른 타일에 엶(`gallery.ts` `EditAction`의 `tile`, `openEditor`). 시험: home "a tile of the panel that also shows in the gallery…". 커밋 6746674.

## ISSUE-002

- 수정: 패널 타일 최소 폭 규칙을 `.folder-window .cards.folder-window-cards`로 보기 규칙보다 명시도를 높여 큰 타일에도 적용. 설계·DECISIONS·CSS 주석을 "패널 370px 이상(창 약 1234px 이상)이면 두 줄, 좁으면 한 줄"로 맞춤. 시험: home "the panel beside the dock shows two tiles across…"(1440, 세 보기 모두 2열). 커밋 6746674.

## ISSUE-003

- 수정: 패널 `close` 처리에서 `dock.refresh()`를 부르고(`gallery.ts`), refresh가 다른 목록에서 타일을 찾으면 `chosenList`를 그 목록으로 옮김(`dock.ts`). 시험: home "a tile chosen in the panel, the panel closed…"(`최근 추가`, 닫은 뒤 바깥 `재즈 라디오` 선택·독 이름 바꾸기가 바깥 쪽), "a tile of the panel that also shows…"에 닫은 뒤 선택 하나·독과 같음. 커밋 49030f3.

## ISSUE-004

- 수정: `docs/DECISIONS.md` 043 첫 줄 괄호에서 "타일 두 줄"을 빼 같은 줄 뒤의 조건부 문구만 남김. 커밋 49030f3.

## ISSUE-005

- 수정: `renderFolderWindow` 끝에서 `dock.refresh()`를 불러 패널을 다시 그릴 때마다(다른 폴더·경로·변경) 독을 맞춤(`gallery.ts`). 시험: home "a tile chosen in the panel, the panel moved to another folder…"(`전체`는 라이브러리, `최근 추가`는 바깥 `재즈 라디오` 선택 하나·독 같음). 이로써 "the dock shows the library…"가 낡은 독에 기대어 통과하던 부분(독 `열기` 뒤 포커스로 골라진 패널 첫 타일을 한 번 눌러 열던 것)을 실제 동작대로 고치고 DESIGN에 적음. 커밋 0a1eee2.
