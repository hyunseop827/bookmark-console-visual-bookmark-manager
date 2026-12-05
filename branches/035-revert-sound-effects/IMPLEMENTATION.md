# 035 효과음 지우기 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/sound.ts` | 삭제 | 효과음 모듈 | R1 |
| `tests/unit/sound.test.ts` | 삭제 | 효과음 단위 시험 | R1 |
| `tests/e2e/sound.spec.ts` | 삭제 | 효과음 브라우저 시험 | R1 |
| `src/gallery/gallery.ts` | 수정 | 효과음 import·버튼·`sound.play` 호출·`soundOnOpen`·`showSoundState`·`toggleSound`·다른 탭 따라가기 삭제(033 직전으로, 배경 034는 유지) | R1, R2 |
| `src/gallery/index.html` | 수정 | `#sound` 버튼 삭제 | R1 |
| `src/gallery/gallery.css` | 수정 | `.tool-sound` 아이콘·눌림 규칙 삭제 | R1 |
| `docs/HANDOFF.md` | 수정 | 효과음 뺌, 작업 목록·다음 번호·시험 수 | R3 |
| `docs/DECISIONS.md` | 수정 | "효과음 (033, 035에서 뺌)"과 사유, 정하지 않은 것에서 효과음 기본값 뺌 | R3 |
| `docs/STORE.md` | 수정 | 등록 문안의 효과음 문장 뺌 | R3 |
| `docs/PRIVACY.md` | 수정 | 저장 항목에서 효과음 뺌(한·영) | R3 |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄, §10 효과음, §11 후보, §14 미정 사항, §15 3단계 | R3 |

## 설계와 달라진 점

없음.
