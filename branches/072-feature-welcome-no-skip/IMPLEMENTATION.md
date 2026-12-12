# 072 구현 — 환영 화면의 건너뛰기 없앰

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/welcome.ts` | 수정 | 첫 단계의 `건너뛰기` 단추와 그 누르기 처리를 지워 단추 줄이 점과 `다음`만, 머리 주석(Escape·시작하기로 닫힘, 072) | R1, R3, R5 |
| `src/gallery/gallery.css` | 수정 | `.welcome-actions`를 세 칸 격자(`1fr auto 1fr`)로: 점은 가운데 칸, `.welcome-primary`는 오른쪽 칸 끝, 다른 단추(`이전`)는 왼쪽 칸 처음 | R2 |
| `src/gallery/messages.ts` | 수정 | `welcome.skip` 지움 | R4 |
| `tests/e2e/welcome.spec.ts` | 수정 | 첫 단계 단추가 `다음`(영어 `Next`) 하나·`.welcome-skip` 없음, 둘째 단계 단추 `이전`·`시작하기`(영어 `Back`·`Get started`), 두 단계의 점·주 단추 자리(1280px 한국어, 380px 영어), 건너뛰기로 닫던 자리를 첫 단계 Escape로 | R1~R4 |
| `docs/DECISIONS.md` | 수정 | `환영 화면의 건너뛰기 없앰 (072)` 절 | R5 |
| `docs/HANDOFF.md` | 수정 | 제목 072 이후, 병합 목록에 072, 환영 화면 줄, 다음 번호 073 | R5 |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄에 072 | R5 |

## 설계와 달라진 점

- 없음. (구현 중 `DESIGN.md`의 R4와 그 검증 방법을 고침: 시험이 단추가 없음을 확인하려고 `.welcome-skip`을 한 번 쓰므로 "`src/`에 남지 않는다"로.)
