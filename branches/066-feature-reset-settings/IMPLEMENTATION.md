# 066 설정 초기화 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/storage/metadata-store.ts` | 수정 | `clear`(`:161`): 모든 태그를 고친 것으로 표시하고 지운 뒤 바로 저장, 읽을 수 없으면 `m`·`c*`를 직접 지우고 빈 상태로(`SyncArea.remove`) | R2 |
| `src/storage/thumbnail-store.ts` | 수정 | `clear`(`:205`): `th.*`를 읽지 못하는 값까지 한 번에 지움, 실패하면 그대로. `remove`가 배열을 받음 | R3 |
| `src/storage/folder-look-store.ts` | 수정 | `clear`(`:219`): `fl.*`를 한 차례에 한 번에 지움 | R3 |
| `src/storage/folder-color-store.ts` | 수정 | `clear`(`:128`): `fc`를 한 차례에 지움 | R3 |
| `src/gallery/photo-store.ts` | 수정 | `clear`(`:154`): 사진 저장소를 비움 | R3 |
| `src/gallery/reset.ts` | 생성 | `ResetPart`, `SETTINGS_KEYS`(화면 설정 열쇠, 언어 제외), `resetSettings`, `RESET_DONE_KEY` | R4, R6 |
| `src/gallery/sort.ts` | 수정 | `SORT_KEY`를 여기로 옮김(`:7`) | R4 |
| `src/gallery/gallery.ts` | 수정 | 초기화 창(`:2146`), `openReset`(`:2151`), `reset`(`:2163`, 저장소 `clear` 뒤(모두는 태그 저장이 실패해도 이어감 `:2168`) 모두면 sync·local·localStorage 비우고 미리보기 권한 반납, 다시 열기), `sayResetDone`(`:2198`, 다시 연 뒤 한 번 알림, 그때는 단축키 안내를 다음으로 `:473`), 칸에서 Enter는 칸 고르기(`:2211`), 닫힐 때 고른 것·모두(한 번 더 묻기) | R1, R5, R6 |
| `src/gallery/palette.ts` | 수정 | 초기화 단추를 누르면 패널을 닫음(`:217`) | R1 |
| `src/gallery/index.html` | 수정 | 설정의 `#reset-button`(`:60`), `#reset-dialog`(`:159`) | R1 |
| `src/gallery/gallery.css` | 수정 | 초기화 창(`:3481` 이하: 칸, 고르면 경고색 테두리, 모두 초기화는 왼쪽 테두리 단추) | R1 |
| `src/gallery/messages.ts` | 수정 | `settings.reset`, `reset.*`(`:155`~`:180`) 한국어·영어 | R7 |
| `tests/unit/metadata-store.test.ts`, `thumbnail-store.test.ts`, `folder-look-store.test.ts`, `folder-colors.test.ts` | 수정 | `clear` 시험(`:62`·읽을 수 없는 태그 `:79`, `:111`, `:59`, `:107`), 썸네일 가짜 저장소의 `remove`가 배열을 받음 | R2, R3 |
| `tests/e2e/reset.spec.ts` | 생성 | 취소·태그(칸을 Enter로)·썸네일과 화면 설정·모두 | R1~R6 |
| `tests/e2e/palette.spec.ts`, `tests/e2e/top-bar.spec.ts` | 수정 | Tab 순서와 설정 맨 아래 순서에 초기화 단추(`palette.spec.ts:172`, `:226`, `top-bar.spec.ts:251`, `:268`) | R1 |
| `docs/DECISIONS.md`, `docs/HANDOFF.md`, `docs/PRIVACY.md`, `.workflow/PROJECT_CONTEXT.md` | 수정 | 066 절, 시험 수·다음 번호, 초기화로 지우기, 상태 줄 | R7 |

## 설계와 달라진 점

없음.
