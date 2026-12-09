# 069 폴더 설정과 새 폴더 모양 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/folder-shape.ts` | 수정 | 모양 일곱(`:11`, `:14`), 예전 열쇠는 초기화용으로만(`:31`), 모양별 보이는 항목 수와 빈 자리 채움 `shapeSlots`(`:42`), 작은 모양 그림 `folderShapeIcon`(`:61`, 클래스 `folder-shape-icon`). 설정 기본값의 읽기·저장·적용 삭제 | R1, R3, R4 |
| `src/gallery/theme-boot.ts`, `src/gallery/palette.ts`, `src/gallery/index.html` | 수정 | 설정 패널과 머리 스크립트에서 폴더 모양 삭제, 화면 설정 초기화 설명에서 폴더 모양 삭제 | R1 |
| `src/gallery/render.ts` | 수정 | 첫 항목 넷까지(`:315`), 폴더 그림 그리기를 `drawFolderPicture`(`:451`)로 떼어 모양에 맞게 자르고 빈 자리 채움, 폴더 타일 단추 `폴더 설정` | R2, R4 |
| `src/gallery/dock.ts` | 수정 | 폴더·창 동작 이름 `폴더 설정`(`:77`, `:89`) | R2 |
| `src/gallery/gallery.ts` | 수정 | 자기 모양이 없으면 기본(`:557`), 편집기에 그 모양으로 사본에 다시 그리기 `drawShape`(`:2111`), 설정 모양 관찰 삭제 | R1, R3 |
| `src/gallery/thumbnail-editor.ts` | 수정 | `drawShape` 선택지(`:45`), 탭 순서 모양 먼저(`:90`), 폴더는 제목 `폴더 설정`(`:113`), 모양에서 시작(`:393`), 모양 일곱(기본=없음), 사진 오류는 이미지 탭을 보이고 말함(`:450`) | R2, R3 |
| `src/gallery/gallery.css` | 수정 | 설정의 모양 규칙 삭제, 작은 모양 그림(`:435`), 모양 규칙(`:2285` 이하: 자리 공통·빈 자리, 카드 `:2342`, 격자 `:2424`, 필름 `:2482`, 클립보드 `:2539`, 서랍 `:2635`, 캡슐 `:2712`, 독), 폴더 설정 단추 아이콘(`:2901`), 창 아이콘(`:3692`), 목록 보기(`:4410`). 상자·바인더 삭제 | R3~R5 |
| `src/gallery/messages.ts` | 수정 | 모양 이름(`:24` 근처), `tile.folderSettings`(`:120`), `dock.folderSettings`(`:145`), `thumb.folderEditor`(`:291`), 모양 설명, 화면 설정 초기화 설명 | R6 |
| `tests/e2e/folder-looks.spec.ts` | 수정 | 모양을 저장소로 주는 도우미(`:59`), 설정 시험(`:756`), 모양×보기 시험을 일곱 모양으로, 067·069 시험(`:922`), 이름·탭 순서·영어 | R1~R6 |
| `tests/e2e/palette.spec.ts`, `window-dock.spec.ts`, `folder-colors.spec.ts`, `folders.spec.ts`, `folder-windows.spec.ts`, `home.spec.ts`, `reset.spec.ts`, `tests/unit/folder-colors.test.ts` | 수정 | 설정의 모양 단계 삭제, `폴더 설정` 이름, 탭 순서, 새 모양 값 | R1, R2 |
| `docs/DECISIONS.md`, `docs/HANDOFF.md`, `docs/PRIVACY.md`, `docs/STORE.md`, `.workflow/PROJECT_CONTEXT.md` | 수정 | 069 절, 시험 수·다음 번호, 화면 설정에서 폴더 모양 삭제, 스토어 문안, 상태 줄 | R6 |

## 설계와 달라진 점

- 폴더 설정이 모양에서 열려, 사진 오류(이미지 파일 아님)는 이미지 탭을 보인 뒤 말하게 했다.
