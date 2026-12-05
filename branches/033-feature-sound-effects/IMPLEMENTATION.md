# 033 합성 효과음 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/sound.ts` | 생성 | `TONES`(이동·선택·열기·뒤로), `SOUND_KEY`, `parseSound`·`readSound`·`saveSound`, `mayRepeat`(45ms), `SoundPlayer`(켜졌을 때만, 첫 소리에 AudioContext, 숨은 페이지·실패 시 무음) | R2, R5, R6 |
| `src/gallery/gallery.ts` | 수정 | `soundButton`·`sound`(`gallery.ts:87`), 이동 소리(`:1112`, `:1129`, `:1137`), 선택(`:962`), 열기(폴더 `:1050`, 링크 `soundOnOpen` `:1141`·`:1205`), 뒤로(Esc `:512`, 빈 곳 `:521`, 닫기 버튼 `:1283`), `showSoundState`·`toggleSound`(`:1146`~), 버튼·다른 탭 따라가기 등록(`:1300`~) | R1~R5 |
| `src/gallery/index.html` | 수정 | 도구 줄에 `#sound` 버튼 | R1 |
| `src/gallery/gallery.css` | 수정 | `.tool-sound` 아이콘(꺼짐·켜짐)과 눌림 강조 | R1, R3 |
| `tests/unit/sound.test.ts` | 생성 | `parseSound`·`mayRepeat`·`TONES`·`SoundPlayer` | R2, R5, R6 |
| `tests/e2e/sound.spec.ts` | 생성 | 처음 꺼짐·무음, 켜기·이동·열기·닫기·기억·끄기, 링크 열기, 다른 탭 | R1~R5 |
| `docs/HANDOFF.md` | 수정 | 지금 상태(효과음), 시험 수, 다음 번호, 3단계 7번 끝남, 정할 것 표에서 효과음 줄 뺌 | — |
| `docs/DECISIONS.md` | 수정 | "효과음 (033)" 결정 | — |
| `docs/STORE.md` | 수정 | 등록 문안에 효과음 한 마디 | — |
| `docs/PRIVACY.md` | 수정 | 이 PC에 저장하는 것 표: "정렬 방식"을 화면 설정(정렬·검색 범위·보기·테마·효과음)으로(한·영) | R5 |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄 | — |

## 설계와 달라진 점

- 리뷰 ISSUE-001로 `docs/PRIVACY.md`를 영향 범위에 더함(예전부터 빠졌던 검색 범위·보기·테마도 함께 적음).
