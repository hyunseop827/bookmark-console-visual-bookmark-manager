# 084 ISSUES

## ISSUE-001 (권고) `docs/DECISIONS.md`의 문장이 시험이 보는 것보다 넓음

- 상태: 확인됨
- 관련 R: R3
- 위치: `docs/DECISIONS.md:814`
- 기대·실제: 기대는 "`index.html`에 박힌 한국어가 `messages.ts`와 같은지는 `tests/unit/i18n.test.ts`가 지킨다"가 사실이어야 한다. 실제로는 그 시험의 패턴(`tests/unit/i18n.test.ts:42`)이 `data-i18n` 글(90곳, 열쇠 72개)만 본다. `data-i18n-attr`의 속성 글 33개와 `data-i18n-html` 글 2개(`shortcuts.step1`·`step2`, `step2`에는 확장 이름이 있음)는 보지 않는다.
- 근거: 같은 패턴과 비교를 한 곳씩 바꾼 `index.html`에 돌렸다. 72개는 모두 알아챘고 33개와 2개는 알아채지 못했다. 차단이 아닌 까닭: `DESIGN.md:32`는 `data-i18n`이라고 정확히 적었고 실제 변경과 맞는다. 이 문장만 넓다. 고치는 길: 문장을 좁히거나 시험을 속성과 HTML까지 넓힌다. 35개는 지금 모두 같아서 넓혀도 바로 통과한다.

## ISSUE-002 (권고) 환영 화면 셋째 안내의 본문이 방침보다 넓음

- 상태: 확인됨
- 관련 R: R4, 목표
- 위치: `src/gallery/messages.ts:240-241`의 `welcome.privateAbout`
- 기대·실제: 앱의 글은 방침이 약속한 것만 말해야 한다(`DESIGN.md`의 목표이고, 이번에 더한 `docs/DECISIONS.md:810`과 `docs/HANDOFF.md:46`의 규칙). 실제로는 같은 안내의 본문 첫 문장이 '외부 서버가 없습니다' / 'There is no server.'다. 방침은 '개발자 서버가 없고' / 'There is no developer server'다(`docs/PRIVACY.md:11, 79`. STORE와 README도 같음).
- 근거: 바로 뒤 문장이 크롬 계정 동기화로 저장한다고 하므로, 서버가 아예 없다는 말은 방침보다 넓다. 차단이 아닌 까닭: 요청 목록과 R4는 제목(`welcome.private`)만 정했다. 고치는 길: '개발자 서버가 없습니다.' / 'There is no developer server.'

## ISSUE-003 (권고) `CHANGELOG.md`에 사진 제외가 없음

- 상태: 확인됨
- 관련 R: R6
- 위치: `CHANGELOG.md:11`
- 기대·실제: 방침은 "태그, 썸네일(사진 제외), 폴더 꾸미기는 구글 계정에도 저장"이다(`docs/PRIVACY.md:12`). 실제로는 "태그와 썸네일이 구글 계정에도 저장되기 때문입니다"에 사진 제외가 없다.
- 근거: '바뀐 점'이 여는 글이라, 자기 사진을 넣은 사람이 사진도 구글 계정에 간다고 읽을 수 있다. 고치는 길: '(사진 제외)'를 넣는다.

## ISSUE-004 (권고) `REVIEW.md` 1차의 파일 수가 틀림

- 상태: 확인됨
- 관련 R: R5
- 위치: `branches/084-fix-true-words/REVIEW.md:18`
- 기대·실제: 'src/에서 바뀐 것은 파일 5개'라고 적혀 있으나 실제는 4개다(`_locales/en/messages.json`, `gallery/index.html`, `gallery/messages.ts`, `gallery/welcome.ts`).
- 근거: `git diff --name-only main...cd1ca85 -- src`가 4줄이다. main...9ecca34도 4개다. 권고로 둔 까닭: 지난 차수의 리뷰 글이고 R5의 판정은 바뀌지 않는다. 변경을 적는 `IMPLEMENTATION.md`는 맞다. 이전 차수는 고쳐 쓰지 않으므로 A 2차에 바로잡는 한 줄이면 된다.
