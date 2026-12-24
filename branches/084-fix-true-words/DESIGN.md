# 084 DESIGN

## 요청

사용자와 이야기한 다른 세션이 맡긴 글 그대로다(2026-12-24). `docs/ROADMAP.md`의 '다음 업데이트 (0.1.1)'에 있던 세 줄이다.

- "1. 저장소의 옛 주소(`chrome-bookmarker`)를 새 주소(`https://github.com/hyunseop827/bookmark-console-visual-bookmark-manager`)로: `src/gallery/welcome.ts`의 `SOURCE_URL`, `tests/e2e/welcome.spec.ts`의 두 곳, `LICENSE`. 이 PC의 git 원격 주소도 새 주소로 바꿉니다. `docs/DECISIONS.md` 068과 `branches/`는 그때의 기록이라 그대로 둡니다."
- "2. 미리보기 설명 창의 '내부망 주소는 읽지 않습니다'를 `docs/PRIVACY.md`의 말과 같게 좁히기: `src/gallery/messages.ts`의 `previews.only` 두 언어, 같은 글이 박힌 `src/gallery/index.html`의 `#previews-dialog`."
- "3. 영어 짧은 설명의 'it stays in your Chrome'과 환영 화면의 '내 데이터는 내 크롬에'를 방침과 같게 고치기: `src/_locales/en/messages.json`의 `appDescription`, `src/gallery/messages.ts`의 `welcome.private`, `docs/STORE.md`, `tests/unit/manifest.test.ts`, `tests/e2e/welcome.spec.ts`."
- "끝난 모습: 세 줄이 로드맵에서 `[x]`와 작업 번호로 바뀌고, `CHANGELOG.md`의 '다음 버전'에 사용자에게 보이는 변경이 적혀 있으며, 리뷰와 최종 확인까지 마친 브랜치가 있습니다. 병합은 사용자가 맡길 때만 합니다. 대시보드의 `storage` 사유를 바꾸는 줄은 사용자가 직접 할 일이라 건드리지 않습니다."
- 리뷰 전에 사용자에게 '리뷰의 전체 시험을 노트북 대신 GitHub의 확인 결과로 대신할까요?'라고 물었고, 사용자가 고른 답은 "앞으로도 GitHub로"다(2026-12-24). 고른 답의 설명: "브랜치 fix/084-true-words를 GitHub(공개 저장소)에 push하고, 10~13분 걸리는 확인 결과를 전체 시험으로 씁니다. 노트북에서는 관련 시험만 돌립니다. 다음 정식 작업도 이렇게 하며, AGENTS.md에 적는 것은 따로 작업으로 합니다."

## 목표

- 확장과 라이선스의 링크가 지금 저장소를 가리키고, 앱과 스토어의 글이 개인정보처리방침(`docs/PRIVACY.md`)과 같은 것만 약속한다.

## 완료 조건

- R1 환영 화면의 'GitHub에서 보기'는 `https://github.com/hyunseop827/bookmark-console-visual-bookmark-manager`를, 업데이트 알림의 '바뀐 점'은 그 아래 `/blob/main/CHANGELOG.md`를 연다. `LICENSE`의 `Required Notice`도 새 주소다. 옛 주소 `hyunseop827/chrome-bookmarker`는 `docs/DECISIONS.md`의 068 절과 `branches/`에만 남는다.
- R2 이 PC의 git 원격 `origin`이 새 주소이고, 그 주소로 `git fetch`가 된다.
- R3 미리보기를 켜기 전의 설명 창이 두 언어 모두 방침과 같이 '집이나 회사 안에서 쓰는 숫자 주소(192.168.0.1 등)의 북마크는 건너뜁니다'라고 말하고, 내부망 주소를 모두 읽지 않는다고는 말하지 않는다. `index.html`에 박힌 글은 `messages.ts`의 한국어와 같다.
- R4 영어 짧은 설명과 환영 화면 셋째 안내의 제목(두 언어)이 방침의 첫 줄 '개발자는 아무 데이터도 받지 않습니다'('The developer receives none of your data')로 말하고, 데이터가 크롬에만 있다고는 말하지 않는다. 셋째 안내의 본문은 서버가 아예 없다고 하지 않고 방침처럼 '개발자 서버가 없습니다'('There is no developer server')라고 한다. 영어 짧은 설명은 132자 이하이고 `docs/STORE.md`의 글과 같다.
- R5 확장이 하는 일(건너뛰는 주소, 저장, 요청, 권한)은 그대로다. `src/`에서 바뀌는 것은 글과 링크의 주소뿐이다.
- R6 로드맵의 세 줄이 `[x]`와 084로 바뀌고 `CHANGELOG.md`의 '다음 버전'에 쓰는 사람이 알아챌 변경이 있다. 대시보드의 `storage` 사유 줄은 그대로다. 전체 시험을 GitHub의 확인으로 대신한다는 결정이 로드맵 3절에 적혀 있고, 작업 방식 문서에 적는 일은 `[ ]` 줄로 남아 있다.

## 설계와 이유

- 링크: `welcome.ts`의 `SOURCE_URL` 한 곳을 고치면 '바뀐 점'의 주소(`CHANGES_URL`)도 따라 바뀐다.
- 미리보기 설명: 방침의 문장을 그대로 쓴다. 코드는 점 없는 이름과 `.local`·`.internal` 등도 건너뛰지만(022), 보통 이름을 쓰는 사내 사이트는 주소만으로 가려낼 수 없다. 그래서 방침처럼 늘 지킬 수 있는 것만 약속한다. 같은 줄의 '다른 페이지는 읽지 않습니다'는 맞는 말이라 남긴다.
- 영어 짧은 설명: 앞 문장은 그대로 두고 뒤의 'No developer server: it stays in your Chrome.'만 방침 첫 줄의 말로 바꾼다. 한국어처럼 저장하는 곳을 적으면('No developer server: saved only in your browser and Chrome sync.') 148자로 스토어의 한도 132자를 넘는다. 한국어 짧은 설명은 이미 크롬 동기화를 말하므로 그대로 둔다.
- 환영 화면: 셋째 안내의 제목을 방침의 첫 줄로 바꾼다. 본문(`welcome.privateAbout`)은 태그와 썸네일이 크롬 계정 동기화로 저장된다고 이미 말하므로, 첫 문장의 '외부 서버'('server')만 방침의 '개발자 서버'('developer server')로 바꾼다. 요청이 든 자리는 제목뿐이지만 같은 안내이고, 크롬 동기화는 구글의 서버를 쓴다(ISSUE-002).
- 단위 시험을 하나 더한다: `index.html`에 박힌 글(`data-i18n`)이 모두 `messages.ts`의 한국어와 같은지 본다. 같은 글이 두 곳에 있어 한쪽만 고치기 쉽고, 지금까지는 `reset.settingsNote` 하나만 시험이 지켰다.
- 다른 PC에 받아 둔 저장소의 원격 주소는 여기서 바꿀 수 없어, 로드맵에 `[ ]` 줄로 나눠 남긴다.

## 영향 범위

- 환영 화면, 미리보기를 켜기 전의 설명 창, 업데이트 알림의 링크, 스토어와 `chrome://extensions`의 영어 설명. 저장 형식과 권한은 바뀌지 않는다.
- 이 PC의 git 설정(모든 워크트리가 함께 씀).

## R별 검증 방법

- R1: `tests/e2e/welcome.spec.ts`(링크 둘), `git grep -n 'hyunseop827/chrome-bookmarker' -- . ':!branches/'`
- R2: `git remote -v`, `git fetch origin`
- R3: `tests/e2e/web-previews.spec.ts`(창의 둘째 줄), `tests/unit/i18n.test.ts`(박힌 글), 두 언어의 화면을 찍어 봄
- R4: `tests/unit/manifest.test.ts`(글과 길이), `tests/e2e/welcome.spec.ts`(두 언어의 제목), `docs/STORE.md`와 대조, 환영 화면을 찍어 봄(본문도)
- R5: `git diff main -- src`에 글과 주소 말고 바뀐 것이 없음, 전체 시험(GitHub의 확인. 노트북에서는 단위 시험과 `welcome.spec.ts`·`web-previews.spec.ts`만)
- R6: 두 문서를 읽어 확인
