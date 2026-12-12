# 074 구현 — 폴더 모양을 네 가지로 줄이고 미리보기 잘림 고침

## 변경

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/folder-shape.ts` | 수정 | 모양 넷(`:15`), 지운 모양 목록 `RETIRED_FOLDER_SHAPES`(`:27`)와 `isRetiredFolderShape`(`:43`), `shapeSlots`(`:52`)의 필름·클립보드 경우 지움, 머리 설명 | R1 R2 R3 |
| `src/gallery/messages.ts` | 수정 | `shape.film`·`shape.clipboard`·`shape.drawer` 지움 | R1 |
| `src/gallery/gallery.css` | 수정 | 필름·클립보드·서랍 규칙(작은 아이콘, 타일, 자리 목록의 `:is()`, 독, 폴더 창 아이콘, 목록 보기)과 설명 지움. 독 폴더 그림의 16:9 상자 규칙(`:2278`). 글자·이미지 독 규칙(`:2264`)은 `--dock-tab`만, 카드의 독 규칙(`:2540`)은 `--dock-tab`을 카드 두 장 자리로. 낮은 독 글자 규칙(`48cqh`) 지움. `.dock-preview` 설명 | R1 R4 R5 R6 |
| `src/gallery/backup.ts` | 수정 | `parseFolder`(`:318`)가 지운 모양을 모양 없음으로 읽음(다른 값이 없어도 빈 항목으로) | R3 |
| `tests/unit/folder-colors.test.ts` | 수정 | 모양 넷·지운 모양·`shapeSlots` 시험(`:102`), 저장소 시험(`:135`)을 지금 모양과 지운 모양 넷으로 | R1 R2 |
| `tests/unit/backup.test.ts` | 수정 | `film`을 지금 모양으로 바꿈(세 곳), 지운 모양 가져오기 시험(`:337`) | R3 |
| `tests/e2e/folder-looks.spec.ts` | 수정 | 모양 넷(`:59`), `showsFolder`의 지운 모양 분기 지움, 낮은 독과 폴더 설정의 상자 확인(`:872`, `:911`), 지운 모양 시험(`:925`), 이름 목록·아이콘 수 | R1 R2 R4 R6 |
| `docs/DECISIONS.md` | 수정 | 074 절 | R7 |
| `docs/HANDOFF.md` | 수정 | 074 이후, 069 줄의 모양 넷, 074 줄, 시험 수(단위 417·브라우저 253), 다음 번호 075 | R7 |
| `docs/STORE.md` | 수정 | 등록 문안의 모양 목록 | R7 |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄에 074 | R7 |

## 설계와 달라진 점

없음.

## A의 확인

- 타입 검사 통과, 빌드 통과.
- 단위: `npx vitest run` 33개 파일 417개 통과.
- 브라우저: `npx playwright test tests/e2e/folder-looks.spec.ts --reporter=line` 11개 통과.
- 화면(탐침, 저장소 밖): 1440×900·1440×860에서 폴더 설정을 열면 미리보기와 그림 302×170(네 모양). 1366×800에서 그림 250×141, 1366×768에서 193×109, 1280×740에서 143×81(모두 16:9, 가운데). 1280×720 이하는 미리보기 24px에 그림 43×24, 편집기 안 미리보기가 보임.
