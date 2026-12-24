# 084 IMPLEMENTATION

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/welcome.ts` | 수정 | `SOURCE_URL`을 새 주소로('바뀐 점'의 `CHANGES_URL`도 따라 바뀜) | R1, R5 |
| `LICENSE` | 수정 | `Required Notice`의 저장소 주소 | R1 |
| `src/gallery/messages.ts` | 수정 | `previews.only`, `welcome.private`, `welcome.privateAbout`의 두 언어 | R3, R4, R5 |
| `src/gallery/index.html` | 수정 | `#previews-dialog`에 박힌 `previews.only`의 한국어 | R3, R5 |
| `src/_locales/en/messages.json` | 수정 | `appDescription`의 뒤 문장 | R4, R5 |
| `tests/e2e/welcome.spec.ts` | 수정 | 새 주소 둘, 두 언어의 셋째 안내 제목 | R1, R4 |
| `tests/e2e/web-previews.spec.ts` | 수정 | 설명 창의 둘째 줄이 말하는 건너뛰는 주소 | R3 |
| `tests/unit/i18n.test.ts` | 수정 | `index.html`의 `data-i18n` 글이 `messages.ts`의 한국어와 같은지 보는 시험을 더함 | R3 |
| `tests/unit/manifest.test.ts` | 수정 | 영어 짧은 설명 | R4 |
| `docs/STORE.md` | 수정 | 영어 짧은 설명 | R4 |
| `docs/ROADMAP.md` | 수정 | 세 줄을 끝냄으로, 다른 PC의 원격 주소를 `[ ]` 줄로 나눔. 3절에 전체 시험을 GitHub의 확인으로 대신한다는 결정과 남은 일 | R6 |
| `CHANGELOG.md` | 수정 | '다음 버전'에 세 줄 | R6 |
| `docs/DECISIONS.md` | 수정 | 084 절과 차례의 줄 | - |
| `docs/HANDOFF.md` | 수정 | 코드 지도의 작업 번호, 앱 안의 글도 방침과 같게 쓴다는 말 | - |
| `branches/084-fix-true-words/DESIGN.md` | 생성 | 이 작업의 설계 | - |
| `branches/084-fix-true-words/IMPLEMENTATION.md` | 생성 | 이 문서 | - |
| `branches/084-fix-true-words/REVIEW.md` | 생성 | 상태, 차수, 최종 확인 | - |
| `branches/084-fix-true-words/ISSUES.md` | 생성 | 리뷰가 낸 문제 | - |
| `branches/084-fix-true-words/FIXES.md` | 생성 | 그 문제를 고친 곳 | - |

저장소 파일이 아닌 것: 이 PC의 git 원격 `origin`을 `git@github.com:hyunseop827/bookmark-console-visual-bookmark-manager.git`으로 바꿨다(R2).

## 설계와 달라진 점

- 처음에는 환영 화면 셋째 안내의 제목만 바꿨다. 1차 리뷰의 권고(ISSUE-002)로 본문의 '외부 서버'도 '개발자 서버'로 바꾸고 `DESIGN.md`를 맞췄다.
