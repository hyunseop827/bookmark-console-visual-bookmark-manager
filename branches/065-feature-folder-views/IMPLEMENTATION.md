# 065 폴더마다 보기 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/view.ts` | 수정 | `FOLDER_VIEWS_KEY`(`:44`), `parseFolderViews`(`:47`, 보기가 아닌 값·깨진 글은 뺌), `readFolderViews`(`:58`), `saveFolderViews`(`:67`, 비면 지움) | R3 |
| `src/gallery/gallery.ts` | 수정 | `folderViews`(`:195`), `viewOfFolder`(`:1117`), `showWindowView`(`:1122`, 창 목록의 `data-view`와 메뉴 값), `chooseWindowView`(`:1131`, 정하거나 지우고 없는 폴더 기록 정리 후 저장, 그 폴더를 보이는 모든 창에 적용 `:1140`), `renderFolderWindow`에서 적용(`:1081`), `wireWindow`에서 메뉴 채우기·연결(`:1191`), 홈 보기 변경 시 `#cards`와 모든 창 다시 적용(`:2825`~`:2833`), 끌기의 앞·뒤를 그 목록의 보기로(`:870`) | R1~R4 |
| `src/gallery/folder-windows.ts` | 수정 | `FolderWin.view`(`:16`, `:74`) | R1 |
| `src/gallery/folder-window.ts` | 수정 | 머리글 끌기·두 번 누르기에서 `select` 제외(`:197`, `:233`) | R5 |
| `src/gallery/index.html` | 수정 | 폴더 창 머리글의 `#folder-view` 메뉴(`:118`) | R1, R5 |
| `src/gallery/gallery.css` | 수정 | 보기 규칙을 목록(`.cards[data-view]`, `:where`로 우선순위 그대로) 기준으로(`:3499` 이하, 중복 머리 `:1886`, `body #cards:not(...)` `:3203`), 아이콘 메뉴(`:3170`, 타일·목록 아이콘, 자기 보기면 강조색) | R1, R5 |
| `src/gallery/messages.ts` | 수정 | `view.home`(`:92`), `window.view`(`:153`) | R6 |
| `tests/unit/view.test.ts` | 수정 | `parseFolderViews` 두 경우(`:11`) | R3 |
| `tests/e2e/views.spec.ts` | 수정 | 폴더 창 보기 시험(`:136`) | R1~R3 |
| `tests/e2e/dock-editors.spec.ts`, `tests/e2e/window-dock.spec.ts` | 수정 | 머리글 빈 곳을 누르는 자리를 메뉴만큼 왼쪽으로(`:445`, `:302`) | R5 |
| `docs/DECISIONS.md`, `docs/HANDOFF.md`, `docs/PRIVACY.md`, `.workflow/PROJECT_CONTEXT.md` | 수정 | 065 절, 시험 수·다음 번호, 화면 설정에 폴더마다 보기, 상태 줄 | R6 |

## 설계와 달라진 점

- 처음엔 글자가 보이는 메뉴였으나 420px 창에서 머리글의 끌 자리를 덮어(`folder-windows.spec.ts:347` 실패) 아이콘 메뉴로 바꿨다. 그래도 `새 폴더` 단추가 46px 왼쪽으로 와서, 머리글의 고정 자리(420px 창의 x 200, 520px 창의 x 300)를 누르던 시험 둘을 빈 곳으로 옮겼다.
