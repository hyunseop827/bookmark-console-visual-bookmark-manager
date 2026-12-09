# 068 첫 설치 환영 화면 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/background/welcome.ts` | 생성 | `openWelcome`(`:9`, 새 탭에 `#welcome`), `welcomeOnInstall`(`:14`, 처음 설치만) | R1 |
| `src/background.ts` | 수정 | `onInstalled`에서 캡처 메뉴와 환영(`:14`) | R1 |
| `src/gallery/welcome.ts` | 생성 | 저장소 주소(`:14`), 환영 창 두 단계(`:49`: 인사·공지 셋·건너뛰기·다음, 언어·테마·단축키·미리보기·이전·시작하기), 단계 보이기(`:152`), 언어는 둘째 단계로 다시 열기(`:169`), 미리보기는 누르는 순간(`:201`), 주소가 부르면 열고 주소에서 지움(`:207`) | R2~R4 |
| `src/gallery/gallery.ts` | 수정 | 환영 시작(`:2988`, 단축키 창·미리보기·닫으면 첫 타일), 불러온 뒤 환영 또는 초기화 알림·단축키 안내(`:494`, 환영이면 안내 안 함 `:392`), 미리보기 바뀜 전달(`:1663`) | R3, R4 |
| `src/gallery/gallery.css` | 수정 | 환영 창(`:3671` 이하: 빛나는 아이콘, 공지 카드와 아이콘, 단계 점, 설정 줄, 좁은 창) | R2, R3, R5 |
| `src/gallery/messages.ts` | 수정 | `welcome.*`(`:154` 이하) 한국어·영어 | R5 |
| `tests/e2e/fixtures.ts` | 수정 | 설치로 열린 환영 탭을 닫음, `keepWelcome`으로 남김(`:34`) | R1 |
| `tests/e2e/welcome.spec.ts` | 생성 | 첫 설치, 환영 두 단계와 설정, 영어·Escape·건너뛰기·좁은 창 | R1~R5 |
| `docs/DECISIONS.md`, `docs/HANDOFF.md`, `.workflow/PROJECT_CONTEXT.md` | 수정 | 068 절, 시험 수·다음 번호, 상태 줄 | R6 |

## 설계와 달라진 점

- 자동화 브라우저에서 환영 탭을 열지 않으려던 `navigator.webdriver` 검사는 서비스 워커에서 참이 아니어서 빼고, 시험 준비가 탭을 닫게 했다.
