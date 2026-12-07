# 056 여러 폴더 창 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/folder-windows.ts` | 생성 | 창 관리: 열린 창(뒤 → 앞)·활성 창, 쌓임 순서(z-index 10~), 페이지 창 재사용·사본 만들기(id `-N`)·닫으면 지우기, 앞 창 기준 자리(`cascadeRect`), 창 누르기·포커스로 앞으로, 갤러리 누르기(포인터 한 번 누른 click만, 창·독·설정·대화 상자·알림 밖 모두)·사람이 갤러리로 옮긴 포커스(Tab·Shift+Tab 직후, 또는 앞 포커스가 갤러리·창 안; 독·설정·대화 상자·알림에서 오거나 앞 포커스가 없던 이동은 빼고)로 갤러리 활성(`body[data-front]`), `close`가 활성 창을 닫으면 맨 앞 창이 활성(닫는 동안의 포커스 되돌림은 갤러리 활성도 창 올리기도 하지 않음) | R1, R3~R5, R7 |
| `src/gallery/folder-window.ts` | 수정 | `CASCADE_STEP`·`cascadeRect`, 틀에 `placeAt`(이번에만 놓을 자리)·`rect`·`dispose`(감시 멈춤), 이번에 자기 자리가 없는 창의 `크게`는 기억된 자리를 지키고 크게인지만 저장, 처음 창은 열 때마다 기억된 자리를 다시 읽음 | R1, R7 |
| `src/gallery/gallery.ts` | 수정 | 창 하나(`folderWindow`·`openFolderId`…) 대신 창 관리 사용: `openFolder(id, {into, fresh})`, 창마다 `renderFolderWindow(win)`, `wireList`·`wireWindow`로 처리 붙이기, `windowClosed`, 놓을 곳의 폴더는 그 창의 폴더, Esc는 활성 창, `N`은 활성 창 폴더, 창 안 수식 키·가운데 버튼 열기는 늘 새 창(`fresh`), 독 `openApart`, 키보드로 닫으면 다음 활성 창 안으로 포커스(없으면 폴더 타일), 경로 단계에도 가운데 버튼(`auxclick`) | R1~R8 |
| `src/gallery/dock.ts` | 수정 | 고르기·누르기 감시를 페이지에서(`.cards` 목록 안 타일), 목록 id로 기억, 폴더 동작에 `새 창으로 열기`(창 안 타일만), 배경 누르기 제외 `dialog:not(.folder-window)` | R6 |
| `src/gallery/gallery.css` | 수정 | 활성·비활성 창(제목·아이콘·그림자), 갤러리 활성일 때 창 어둡게(포인터·포커스면 밝게), 새 폴더 아이콘을 `.folder-window-header .new-folder`로, 알림 z-index 60 | R3, R4 |
| `src/gallery/messages.ts` | 수정 | `dock.openApart`, `shortcut.newFolder` 글 | R6, R8 |
| `tests/e2e/folder-windows.spec.ts` | 생성 | 여러 창·자리·앞으로·끌기·갤러리 활성과 Esc·창 안 열기와 새 창·`N`·활성 창 닫기 뒤 다음 창 활성과 포커스·더블클릭으로 연 창 활성·여백 누르기·이미 열린 폴더도 Ctrl·가운데로 새 창·사본 `크게` 뒤 기억된 자리·창 안에서 연 창 닫기 뒤 남은 창 활성·독 단추로 누른 갤러리 타일 단추(`지우기`, 길게 누른 `이름 바꾸기`)는 활성 그대로·경로 단계 가운데 버튼·같은 페이지에서 다시 연 처음 창의 자리·독에서 Shift+Tab으로 갤러리에 들어가면 갤러리 활성·설정에서 연 단축키 창을 닫아도 창 활성 | R1~R8 |
| `tests/unit/folder-window.test.ts` | 수정 | `cascadeRect` | R1 |
| `tests/e2e/drag-sort.spec.ts` | 수정 | 갤러리의 다른 폴더는 새 창으로 | R1 |
| `tests/e2e/home.spec.ts` | 수정 | 독 `열기` 단추를 글 맨 앞으로 찾기(`새 창으로 열기`와 구분) | R6 |
| `tests/e2e/shortcuts.spec.ts` | 수정 | 새 폴더 설명 글 | R8 |
| `docs/DECISIONS.md` | 수정 | "여러 폴더 창 (056)" 절 | — |
| `docs/HANDOFF.md` | 수정 | 056 반영, 시험 수(단위 331·브라우저 192), 다음 번호 057 | — |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄에 056 | — |

## 설계와 달라진 점

- 없음.
