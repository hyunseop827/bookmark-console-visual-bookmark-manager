# 075 구현 — 이름을 Bookmark Console로 바꾸고 스토어 등록 자료 준비

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/_locales/en/messages.json` | 수정 | `appName` `Bookmark Console – Visual Bookmark Manager`, `actionTitle` `Open Bookmark Console`, `appDescription`(스토어 요약) 새 문장 | R1, R5 |
| `src/_locales/ko/messages.json` | 수정 | `appName` `북마크 콘솔 – 비주얼 북마크 매니저`, `actionTitle` `북마크 콘솔 열기`, `appDescription` 새 문장 | R1, R5 |
| `src/gallery/messages.ts` | 수정 | 환영 제목(`welcome.title`), 단축키 2단계(`shortcuts.step2`) 두 언어의 이름 | R2 |
| `src/gallery/index.html` | 수정 | 단축키 2단계의 처음 글(한국어)을 `messages.ts`와 같게 | R2 |
| `src/gallery/palette.ts` | 수정 | 설정 패널 이름 칸에 크롬이 보이는 이름의 ` – ` 앞만 넣음 | R2 |
| `scripts/screenshots.mjs` | 수정 | 스크린샷 두 장 뒤에 작은 홍보 타일 `release/promo-small.png`(440×280)를 그림. 머리 주석 | R3, R4 |
| `scripts/package.mjs` | 수정 | zip 이름 `bookmark-console-<버전>.zip` | R7 |
| `tests/unit/manifest.test.ts` | 수정 | 툴바 글 기대값. 두 언어의 이름·요약 값과 길이(75자·132자 이하) 시험 추가 | R1, R5 |
| `tests/e2e/welcome.spec.ts` | 수정 | 환영 제목 기대값 | R2 |
| `tests/e2e/top-bar.spec.ts` | 수정 | 이름 칸 기대값 `북마크 콘솔`(한국어·영어 갤러리 두 곳), 주석 | R2 |
| `tests/e2e/shortcuts.spec.ts` | 수정 | 2단계 글이 `‘북마크 콘솔’(영어 화면은 Bookmark Console) 아래`를 담는지 확인 추가 | R2 |
| `docs/STORE.md` | 수정 | 새 이름과 바꿀 곳, 제출 순서(zip 이름·홍보 타일), 짧은 설명 두 언어, 영어·한국어 상세 설명(073 백업·074 모양 넷·053 언어), 개인정보 보호 탭 영어 답 | R5 |
| `docs/PRIVACY.md` | 수정 | 한국어·영어 모두 이름, 시행일 2026-12-13, 연락처 메일 | R6 |
| `docs/PUBLISH_GUIDE.md` | 수정 | 이름·연락처 [x], 개발자 계정 메일과 연락처 메일을 바꾸는 법, zip 이름, 홍보 타일, 등록정보 안내 | R8 |
| `docs/DECISIONS.md` | 수정 | 확장 이름 표 줄(001 기록에 075 덧붙임), 미정 목록에서 이름 뺌, 075 절 | R8 |
| `docs/HANDOFF.md` | 수정 | 075, 다음 번호 076, 단위 시험 418개, 설정 패널 이름, 스크린샷 명령, 스토어 남은 일, 정해야 할 것 | R8 |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 제목, 마지막 업데이트, 상태 줄(075), 미정 사항 확장 이름 [x], 실행·검증 명령(zip 이름·홍보 타일) | R8 |

## 설계와 달라진 점

- 스토어 요약(`appDescription`)을 두 언어 모두 다시 썼다. 처음 설계에는 없었다.
  - 이유: 대시보드의 짧은 설명은 따로 쓰지 않고 manifest의 `appDescription`이 그대로 들어간다. 옛 문장에는 태그와 '개발자 서버 없음'이 없었다.
  - 그래서 `docs/STORE.md`의 짧은 설명과 같게 맞추고 132자 이하로 했다(영어 129자, 한국어 75자).
  - 설계의 R5와 그 검증 방법에 이 내용을 더했다.
- 설정 패널 이름 칸의 브라우저 시험 기대값은 `북마크 콘솔`이다.
  - 처음에는 `Bookmark Console`로 적었다. 하지만 시험 크롬이 한국어(`--lang=ko`)라 크롬이 보이는 이름은 한국어다.
  - 071처럼 이름 칸은 갤러리 언어가 아니라 크롬 언어를 따르므로, 영어 갤러리에서도 `북마크 콘솔`이다.
  - 설계의 R2 문장과 검증 방법에 한국어 크롬의 경우를 더했다.
