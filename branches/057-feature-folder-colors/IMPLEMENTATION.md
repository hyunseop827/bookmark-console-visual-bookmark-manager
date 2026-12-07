# 057 폴더 색 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/folder-colors.ts` | 생성 | 색 8가지·색상(hue), `hashText`(FNV-1a 8자리), `folderPlace`·`folderKey`, `colorMoves`(지운 폴더가 남긴 색은 비킴, 같은 자리 쌍둥이면 둠) | R1, R4, R5 |
| `src/storage/folder-color-store.ts` | 생성 | `storage.sync` `fc` 읽기·쓰기·옮기기(원래 색을 먼저 읽고 함께 적용: 맞바꾸기·사슬), 용량 확인(`FolderColorQuotaError`), 다른 PC 변경 따르기(메아리 무시) | R3, R5, R7 |
| `src/gallery/gallery.ts` | 수정 | 색 저장소 열기, 불러올 때 폴더 키 계산·`colorMoves`로 색 옮기기·`folderColorIds` 기억, 바깥 타일 다시 만들기(`buildOuterTiles`), 타일·종이에 색, 폴더 창 아이콘 색, 색 창(`askFolderColor`·`takeColor` 미리 보기 `colorTrial`, 닫을 때 한 번 저장 `keepColorTrial`, 방향키·누르기), Esc 폴더 창 닫기에서 색 창 제외, 색이 바뀌면 다시 그림(편집·끌기 중이면 끝난 뒤, `showColors`) | R1~R7, R5b |
| `src/gallery/render.ts` | 수정 | `FolderTile.color`, 하위 폴더 종이 색, 폴더 타일 `--hue`·`data-color`, 서명에 색 | R2, R6 |
| `src/gallery/dock.ts` | 수정 | 폴더 동작 `색 바꾸기`(`color` 훅) | R1 |
| `src/gallery/index.html` | 수정 | 색 창(`#color-dialog`, `#color-swatches`) | R1 |
| `src/gallery/gallery.css` | 수정 | 색 있는 폴더 채도·밝기(라이트·다크), 창 아이콘 색(활성이 아닌 창은 옅게), 견본 | R2, R6 |
| `src/gallery/messages.ts` | 수정 | `dock.color`, `color.*`(쓰지 않는 키 없음) | R1, R7 |
| `tests/unit/folder-colors.test.ts` | 생성 | 색·해시·자리·키·`colorMoves`(남은 색·쌍둥이), 저장소(읽기·쓰기·옮기기·맞바꾸기·사슬·메아리·용량) | R3~R5, R7 |
| `tests/e2e/folder-colors.spec.ts` | 생성 | 독에서 고르기·창·견본·저장·새로 고침·`기본`, 이름 바꾸기·옮기기·닫힌 동안 이름 바꾸기, 방향키·Enter·Esc, 다른 PC, 방향키 동안 쓰기 없음·닫을 때 한 번, 지운 색 자리로 이름 바꾸기, 닫힌 동안 이름 맞바꾸기·연달아 바꾸기, 편집 중 다른 PC 색 변경 | R1~R6, R5b |
| `tests/e2e/home.spec.ts` | 수정 | 독 폴더 단추 목록에 `색 바꾸기` | R1 |
| `tests/e2e/folder-windows.spec.ts` | 수정 | 독 폴더 단추 목록에 `색 바꾸기` | R1 |
| `docs/DECISIONS.md` | 수정 | "폴더 색 (057)" 절(닫을 때 한 번 저장, 지운 색 남김·되돌리기, 편집·끌기 중엔 미룸 포함) | — |
| `docs/HANDOFF.md` | 수정 | 057 반영, 시험 수(단위 340·브라우저 200), 다음 번호 058 | — |
| `docs/STORE.md` | 수정 | `storage` 권한 사유에 폴더 색(sync)·색 있는 폴더 번호(local) | R3, R5 |
| `docs/PRIVACY.md` | 수정 | 저장하는 것에 폴더 색(sync)·색 있는 폴더 번호(local), 한·영 | R3, R5 |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄, §7.1 저장 위치에 폴더 색 | — |

## 설계와 달라진 점

- 없음.
