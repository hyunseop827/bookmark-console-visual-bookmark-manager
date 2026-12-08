# 060 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/dock.ts` | 수정 | 고른 창(`chosenWindow`)과 `showWindow`·`chosenWindow`; 창을 누르면(타일·닫기 단추 빼고, 어느 단추로나) 고름, 바깥에서 창 안 타일이 아닌 곳으로 포커스가 오면 고름(누르기가 준 포커스, 곧 누른 곳이나 그것을 품은 곳으로 간 포커스는 빼고); 창의 폴더 보이기(`describeWindow`), 창 단추(이름·색·옮기기·지우기·창 닫기 `Esc`, 바꿀 수 없는 폴더는 색·닫기, 주 단추 없음) → `windowAction`; 단추마다 `data-action`; 독 Esc는 창의 닫기 단추로; 배경 누르기 예외에 폴더 창 전체 | R1~R5 |
| `src/gallery/gallery.ts` | 수정 | 독 연결 `describeWindow`(열린 폴더·이름·내용·경로·그림·바꿀 수 있는지)·`windowAction`; `openFolder` 끝과 `windowClosed`(앞 창)에서 `dock.showWindow`; `askFolderColor`·`moveToFolder`가 id를 받음, 지우기를 `deleteNode`로 뺌; `askFolderName`이 이름 바꾸기용 제목·칸·단추를 받음, `renameFolder`; `rememberFocus`가 독이 창을 보일 때 같은 단추(창이 닫혔으면 지금 창의 첫 단추)로, 타일일 때도 그 타일이면 같은 독 단추로; 독 단추에서 연 색 창이 닫히면 같은 독 단추로(`colorReturn`); 이름은 잘라 비교 | R1~R6 |
| `src/gallery/render.ts` | 수정 | 폴더 타일 그림을 `createFolderPicture`로 뺌(타일 모양은 같음) | R1 |
| `src/gallery/messages.ts` | 수정 | `kind.openFolder`·`dock.closeWindow`·`name.renameLabel`·`name.renameButton` 더함, `dock.hint`에 폴더 창 한 문장 | R7 |
| `src/gallery/index.html` | 수정 | 독 안내 글 기본값을 `dock.hint`와 맞춤 | R7 |
| `tests/e2e/window-dock.spec.ts` | 생성 | 창 누르기(제목 줄·빈 곳·타일·독·배경, 오른쪽·가운데 단추), 키로 색 바꾸기 뒤 포커스(창·갤러리 폴더 타일), 앞뒤 공백 이름, 폴더를 따라감(다시 열기·창 안 열기·경로·Ctrl·새 창으로 열기·× 뒤 앞 창·마지막 창), 창 단추(이름 창·색·옮기기·지우기·닫기, 키보드 포커스, 새 폴더 이름 창), 기타 북마크 단추·포커스로 고르기(누른 바로 뒤도)·독 Esc·키로 창 닫기, 영어 | R1~R7 |
| `tests/e2e/folder-windows.spec.ts` | 수정 | 창 제목 줄을 누르면 독이 창의 폴더(그 단추가 창을 활성으로 둠, 갤러리 타일 단추는 어디서도 오지 않은 포커스로 고른 뒤); × 뒤 재즈는 누르기로 고름 | R2~R4 |
| `tests/e2e/home.spec.ts` | 수정 | 경로로 올라가면 독은 창의 새 폴더, 창에서 고른 타일이 다른 곳의 옮김으로 사라지면 갤러리의 같은 타일(043) | R2, R3 |
| `docs/HANDOFF.md` | 수정 | 001~060 병합 표기, 독의 열린 폴더, 시험 수, 다음 번호 061 | — |
| `docs/DECISIONS.md` | 수정 | 060 절 | — |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄에 060 | — |

## 설계와 달라진 점

없음.
