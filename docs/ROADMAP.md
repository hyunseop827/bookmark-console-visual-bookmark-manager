# 로드맵

2026-12-13 전체 점검(추가·삭제·개선 후보 57개를 찾아 반박 검증)으로 정리했습니다.

- 목표: 지금 상태로 먼저 웹스토어에 올리고 계속 업데이트합니다. 기준은 내가 매일 편하게 쓰는 것(북마크 1~3천 개)이고, 나 같은 사람이 대상입니다.
- 쓰는 법: 한 줄을 작업 하나(브랜치)로 고칩니다. 병합되면 `[x]`로 바꾸고 작업 번호를 적습니다.
- 괄호 안은 근거 위치와 크기입니다(S 반나절 이하 · M 하루~이틀 · L 그 이상).

## 1. 출시 전

- [x] 확장 이름(Bookmark Console), 영어 등록 문안, 방침 연락처·시행일, 스크린샷 다시 찍기와 작은 홍보 타일 (075)
- [x] 미리보기를 끄면 대기·진행 중인 요청도 멈추기 — 지금은 권한만 돌려주고 대기열은 계속 나가, PRIVACY.md의 "끄면 요청을 멈춥니다"와 어긋남 (src/gallery/gallery.ts:1694, src/gallery/web-previews.ts:315 · S) (076)
- [x] 미리보기는 보이는 타일부터 요청하기 — 지금은 켜면 화면과 상관없이 모든 북마크를 한꺼번에 줄 세우고, 결과마다 모든 타일을 훑고 캐시를 따로 쓰며, 페이지를 `</head>`에서 멈추지 않고 1MB까지 읽음 (src/gallery/gallery.ts:1658, src/gallery/gallery.ts:547, src/gallery/web-previews.ts:245 · M) (076)
- [x] 저장소 열기가 실패하면 빈 탭 대신 까닭과 다시 열기 — 시작 코드에 오류 처리가 없고, 사진 하나가 깨져도 갤러리가 뜨지 않음 (src/gallery/gallery.ts:237, src/gallery/gallery.ts:3320, src/gallery/photo-store.ts:127 · S) (076)
- [x] 최소 크롬 114 → 116 — `runtime.getContexts`가 116부터라 114·115에서는 아이콘을 눌러도 열리지 않음 (src/manifest.json:7, src/background/open-gallery.ts:42 · S) (076)
- [x] 소스 공개와 라이선스 — 비상업적 이용만 허용(PolyForm Noncommercial 1.0.0), LICENSE·소개 README, 환영 화면의 '오픈소스'를 '소스 공개'로 (src/gallery/welcome.ts:15, src/gallery/messages.ts:164 · S) (076)
- [ ] GitHub 저장소를 공개로 바꾸기 — 직접. 지금은 비공개라 환영 화면의 링크가 다른 사람에게는 404
- [x] 스크린샷에 썸네일이 보이게, 영어판도 — 지금은 바깥 요청을 모두 끊고 찍어 첫 글자 그림만 나옴. 가짜 og:image로 채움 (076)
- [x] PRIVACY.md 남은 빈틈 — 빠진 저장 항목(폴더 창 위치·최근 옮긴 폴더), og:image가 다른 호스트(CDN)일 수 있음, 다시 확인하는 주기(찾음 30일·없음 7일·실패 1일) (076)
- [ ] 직접 확인: `chrome://bookmarks`에 '이 기기에만'과 계정 북마크가 따로 보이는지 — 그렇다면 갤러리가 엉뚱한 북마크바를 홈으로 잡을 수 있음. 지금은 첫 폴더를 북마크바로 가정하고 크롬 134+의 `folderType`을 쓰지 않음 (src/gallery/bookmarks.ts:23 · 확인 S, 고치기 M)
- [ ] 올린 뒤 손 점검 — 새 프로필에 설치, 한글 태그 입력, 두 PC 동기화('목록에 없음'으로 올리면 확장 ID가 고정돼 확인할 수 있음), VoiceOver, 200% 확대, 영어 크롬 (S)

## 2. 매일 쓰는 편의

- [x] 태그 관리 — 이름 바꾸기·합치기·지우기, 전체 태그 보기. 지금은 북마크마다 하나씩만 고치고, 대소문자만 다른 태그가 레일에 따로 나오며, 휠은 4개씩만 보임 (src/storage/metadata-store.ts:146, src/gallery/gallery.ts:1296, src/gallery/rail.ts:22 · M) (078)
  - 078(`feature/078-tag-view-quick-add`)에서 이렇게 작업:
    - 검색창 오른쪽에 보기 전환 '보여 줄 것'(전체·북마크·폴더·태그)을 두고, 검색창 안 범위 메뉴는 뺐다. 보기는 기억하지 않는다(늘 전체로 열림).
    - 북마크는 폴더 안까지 모든 북마크를 하나씩 따로 보이고, 그 안의 거르기 [모두·태그 없음·중복]으로 태그 없음과 중복을 옮겼다. 폴더는 모든 폴더만 보인다.
    - 태그는 모든 태그를 타일로 늘어놓고, 많이 쓴 태그일수록 글자를 크게 보인다(로그 눈금 최대 5단계, 가장 큰 단계는 강조색). 많이 쓴 순·이름순 정렬, 검색창은 태그 이름을 거른다.
    - 태그를 누르면 그 아래에 '#태그 · 북마크 N개 · 폴더 M곳', 그 태그의 북마크가 든 폴더 칩(누르면 폴더 창), 그 북마크가 바로 보인다.
    - 이름 바꾸기(같은 이름의 태그가 있으면 물은 뒤 합침)·지우기(북마크에서 떼기, 북마크는 그대로)는 모든 북마크에 한 번에 하고, 8초 동안 되돌릴 수 있다. 타일에서 F2·Delete도 된다.
    - 대소문자만 다른 태그는 한 태그로 보인다. 저장된 철자는 그대로 두고, 통일은 이름 바꾸기로 한다.
    - 폴더 자체에는 태그를 붙이지 않았다('폴더 M곳'은 그 태그의 북마크가 든 폴더). 폴더 태그와 타일 등장 움직임은 써 본 뒤 정한다.
- [x] 보고 있는 페이지에서 바로 태그 달기 — 우클릭 "태그 달기…", 북마크가 아니면 북마크까지. 새 권한 없음 (src/background/capture.ts:109 · M) (078)
  - 078(`feature/078-tag-view-quick-add`)에서 이렇게 작업:
    - 웹 페이지 우클릭 → '북마크 콘솔' → '북마크 추가…', 툴바 아이콘 우클릭 → '이 페이지 북마크 추가…', 또는 크롬 단축키(처음 제안 Alt+Shift+S, 크롬 단축키 설정에서 바꿈). '태그 달기…' 대신 사용자가 정한 '북마크 추가'다.
    - 누르면 바로 북마크한다: 작은 창에서 마지막으로 고른 폴더(없으면 북마크바) 끝에, 이름은 탭 제목. 같은 페이지의 북마크가 있으면 새로 만들지 않고 그것을 연다. 결과는 툴바 배지(✓·!).
    - 그다음 툴바 팝업으로 작은 창이 뜬다(팝업을 열 수 없으면, 예: 크롬 127 전, 따로 뜬 작은 창). 이름·폴더(지금 폴더, 최근, 나머지, 글자로 거르기)·태그(쓰던 태그 제안)를 바로 바꾸고, 새로 만든 북마크는 '북마크 취소'로 지운다. 열린 갤러리에도 바로 보인다.
    - 새 권한은 없다(activeTab·contextMenus 그대로). 그 탭의 주소와 제목만 읽는다.
- [ ] 동기화 공간 보기와 정리 — 경고 문구는 '태그 저장 공간'이지만 실제로는 썸네일·폴더 꾸미기까지 합친 양. 주소·글자 썸네일은 약 496개에서 미리 알림 없이 막힘. 지운 북마크의 태그·썸네일·사진이 쌓임 → 설정에 KB·항목 수를 보이고, 누를 때만 정리하고, 만료된 캐시는 자동 정리 (src/storage/metadata-store.ts:190, src/gallery/messages.ts:413, src/storage/thumbnail-store.ts:229 · S~M)
- [ ] 키보드 되돌리기 — 되돌리기 단추가 8초 뒤 사라지는 알림 안에만 있음 → Ctrl/⌘+Z, 포커스가 있는 동안 타이머 멈춤. 독이 숨는 1000px 이하에서도 폴더로 옮기기 (src/gallery/gallery.ts:100, src/gallery/render.ts:285 · M)
- [ ] 검색 결과 '모두 열기' — 유튜브 이어 보기(`watch_videos`)는 지금도 되는지 먼저 확인 (src/gallery/youtube.ts:26 · S)
- [ ] 버전을 한 곳에서 관리, CHANGELOG, 업데이트 알림 — 계속 업데이트할 거라 첫 업데이트 전에 (package.json:3, src/manifest.json:4, src/background/welcome.ts:14 · S)
- [ ] 첫 실행 다듬기 — 권한 창 전에 미리보기가 하는 일 설명, 북마크 0개 안내, 툴바 고정 안내 (src/gallery/welcome.ts:126, src/gallery/gallery.ts:990 · M)

## 3. 개발 흐름(노트북 열 줄이기)

- [ ] 전체 확인을 GitHub Actions로 — `npm run check`(약 9분)를 원격에서 돌리고 로컬은 바뀐 곳만. AGENTS.md의 '전체 시험'을 CI 결과로 대신할지 정하기 (package.json:11 · S~M)
- [ ] 브라우저 시험이 시험마다 Chromium을 새로 띄우지 않게 — 253번 띄우고, 고정 대기가 59곳(약 30초) → 브라우저 재사용, 조건 대기 (tests/e2e/fixtures.ts:36, playwright.config.ts:5 · M)
- [ ] 브라우저 시험으로만 지키는 순수 로직을 단위 시험으로 — 폴더 값 옮기기, 배지 시간(7.5초 대기), 검색 정렬 (src/gallery/gallery.ts:624, tests/e2e/capture.spec.ts:125 · M)

## 4. 다듬기와 구조(그 부분을 고칠 때)

- [ ] 검색 속도 — 첫 글자에 전체 다시 그리기, 글자마다 전체 다시 계산. 3천 개로 먼저 재 보고 필요한 만큼 (src/gallery/gallery.ts:1407, src/gallery/gallery.ts:3216 · M)
- [ ] gallery.ts(3321줄)를 책임별 모듈로 — 한 번에 말고 그 부분을 고칠 때 조금씩 (L)
- [ ] gallery.css(4432줄)를 구역별 파일로, 빌드는 한 파일로 (scripts/build.mjs:45 · S)
- [ ] 세 저장소에 복사된 한도 검사를 하나로, 화면 설정 열쇠를 표 하나로(지금은 reset·backup 네 곳을 손으로 맞춤) (src/storage/thumbnail-store.ts:226, src/gallery/reset.ts:25 · S~M)
- [ ] 흐린 글자 대비 4.5:1, 고대비 모드의 포커스, 움직임 줄이기 빈틈 (src/gallery/gallery.css:14, src/gallery/gallery.css:65 · S)
- [ ] 쉴 때 배경 애니메이션 멈추기 (src/gallery/gallery.css:138 · S)
- [ ] 끄는 동안 모든 타일 위치를 다시 재는 일 줄이기 (src/gallery/drag.ts:214 · S)
- [ ] 다국어 마무리 — 영어 화면의 날짜·시간 형식, 크롬 언어를 바꾼 뒤의 우클릭 메뉴 (src/gallery/i18n.ts:84, src/background.ts:12 · S)
- [ ] 보안 마무리 — 리다이렉트 중간 주소, 백업 파일 크기 상한, 메시지 보낸 쪽 확인 (src/gallery/web-previews.ts:337, src/gallery/backup-window.ts:84 · S)

## 5. 지울 것(동작은 그대로)

- [ ] 화면에 나올 수 없는 '동기화됨' 문구·초록 점·`--ok` 색 (src/gallery/gallery.ts:1599 · S)
- [ ] 안 쓰는 CSS 변수 2개(`--sheen-soft`, `--plate-shadow-strong`), 아무도 읽지 않는 class 3개(`palette-backup`, `palette-reset`, `card-thumb-close`) (S)
- [ ] 시험에서만 쓰는 src 함수·상수 6개(`parseTagInput`, `duplicatesOf`, `parseFolderColors`, `allTags`, `KEY_LENGTH`, `lang`)와 body의 `data-view`, 어디서도 가져다 쓰지 않는 export 약 70개 (S)
- [ ] 스토어 zip에 들어가는 빌드 전용 `icon-small.svg` (scripts/build.mjs:61 · S)
- [ ] 틀린 주석 한 줄 (src/gallery/gallery.ts:272 · S)
- [ ] 낡은 문서 — PROJECT_CONTEXT 첫 상태 줄(2,585자, 세션마다 읽음)과 이미 정한 '[ ]', HANDOFF의 틀린 설명(없는 🖼 단추, 옛 폴더 모양, FOLDER_PREVIEWS 3), DECISIONS 머리말과 절 구조, STORE·PUBLISH_GUIDE 겹침 (S~M, 075·076 병합 뒤)
- [ ] (선택) `design/` 로고 시안 94개(1.27MB) — 지워도 git 기록에는 남음

## 6. 나중에

- 여러 타일을 골라 한꺼번에 태그 달기·옮기기·지우기 (L)
- 화면 설정(테마·배경·보기·정렬)을 모든 PC에 같게 (M)
- 주소창에서 태그로 찾기(omnibox) (M)
- 다른 도구의 태그 가져오기, 태그를 담은 북마크 HTML 내보내기 (M)
- 최근 연 북마크(`dateLastUsed` — 갤러리에서 연 것도 바뀌는지 확인 뒤) (S)

## 하지 않기로 한 것(점검에서 반박됨)

- 쓰는 기능 빼기(단축키 바꾸기 등) — 모두 씀
- 옛 저장값 호환 코드 떼기 — 백업 파일 호환에 필요(054·069·074)
- 폴더 색(`fc`)·모양(`fs`) 저장소 합치기 — 항목 하나에 담을 폴더 수가 절반이 됨
- '없음'을 확인하는 한 줄짜리 회귀 시험 떼기 — 얻는 것이 없음
