# 076 구현 — 출시 전 정리

## 변경

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/request-limiter.ts` | 수정 | 요청마다 AbortSignal을 주는 `run(work(signal))`, 대기 요청은 실행하지 않고 진행 중 요청은 abort하는 `cancel()`(세대 번호), 멈춘 요청의 `RequestCancelled` | R1 |
| `src/gallery/web-previews.ts` | 수정 | `cancelAll()`·`flush()`·`close()`(초기화 전: 요청을 멈추고 그 뒤로 묻지도 쓰지도 않음), 멈춘 요청은 캐시에 넣지 않음, 캐시 쓰기는 `CacheWriter`로, `readStart`가 head 끝 태그에서 멈춤(조각 경계 포함. `</head>` 글자를 찾으면 `holdsHeadEnd`가 HTML로 읽어 확인, 태그 읽기 `tags`가 head 끝 태그도 알림) | R1 R3 R4 |
| `src/gallery/playlist-thumbnails.ts` | 수정 | fetcher가 signal을 받음, `cancelAll()`·`flush()`·`close()`(초기화 전), 멈춘 요청은 캐시에 넣지 않음, 캐시 쓰기는 `CacheWriter`로, 실패한 요청은 이 페이지에서 기억해 `forgetFailures()` 전까지 다시 보내지 않음(멈춘 요청은 기억하지 않음) | R1 R2 R3 |
| `src/gallery/cache-writer.ts` | 생성 | 결과를 1초(`SAVE_DELAY_MS`) 모아 `storage.local.set` 한 번으로 씀, `flush()`, 실패하면 메모리에만, `close()`(모아 둔 결과를 버리고 그 뒤로 쓰지 않음) | R3 |
| `src/gallery/preview-watch.ts` | 생성 | `watchPreviews()`: 스크롤 루트(페이지, 폴더 창 목록)마다 IntersectionObserver(`rootMargin '100% 0px'`), MutationObserver로 들어오고 나가는 타일을 따라감(같은 목록 안에서 자리만 옮긴 타일은 건너뜀), 카드·종이를 URL 키·재생목록 ID로 색인(`near()`, `named()`) | R2 R3 |
| `src/gallery/gallery.ts` | 수정 | 모든 북마크를 요청하던 두 함수를 화면 근처 타일 기준(`requestPreviewsOf`·`requestPreviewsNear`·`requestPreview`)으로 바꿈(재생목록도 온라인일 때만, `requestPreviewsNear`에서 재생목록 실패 기억을 비움), `showFetched`는 색인으로 그 북마크에만, 끌 때 `stopPreviewRequests()`, 끄기 단추와 권한 제거 알림은 `holdPreviews()`로 먼저 멈추고 접근을 돌려주는(다시 묻는) 동안 새 요청을 막음(`previewsHeld`, 돌려주지 못하면 다시 요청), `pagehide`에 캐시 `flush`, '모두 초기화'가 `storage.local`을 비우기 전에 두 fetcher를 `close()`. 저장소 열기를 `opening()`으로 감싸고, `load()`가 `loadAndDraw()`를 감싸 어느 load든 첫 그리기가 실패하면 안내, 사진을 읽지 못했으면 첫 그리기의 알림 사슬에서 한 번(`sayPhotosUnread`) | R1 R2 R3 R5 R6 |
| `src/gallery/start-failure.ts` | 생성 | `showStartFailure()`: 고정 덮개와 `inert`, 페이지의 키는 캡처 단계에서 멈춤, 제목·오류 메시지·`다시 열기`(페이지 다시 열기), 포커스. `opening()`: 실패하면 안내를 그리고 같은 오류를 다시 던짐 | R5 |
| `src/gallery/photo-store.ts` | 수정 | 사진 읽기가 실패하면 만든 object URL을 풀고 사진 없이 열기, DB 열기 실패도 같음(IndexedDB가 있을 때), `readFailed()`, 읽지 못한 동안의 `delete()`는 DB에서도 지움(실패는 조용히) | R6 |
| `src/gallery/messages.ts` | 수정 | `welcome.openSource`·`welcome.openSourceAbout`(소스 공개, 비상업적 이용), 새 키 `start.failed`·`start.reopen`·`photo.readFailed` | R5 R6 R9 |
| `src/gallery/gallery.css` | 수정 | 끝에 `.start-failure` 구역(상자·단추는 `.confirm-dialog` 틀 재사용), 환영 화면 주석 | R5 R9 |
| `src/gallery/welcome.ts` | 수정 | 주석(소스 공개) | R9 |
| `src/manifest.json` | 수정 | `minimum_chrome_version` 116 | R7 |
| `scripts/build.mjs` | 수정 | target `chrome116` | R7 |
| `scripts/screenshots.mjs` | 수정 | 예시 페이지 12개(대표 이미지 HTML)와 그림 12개를 route로 돌려주고 나머지는 끊음, 영어·한국어 다크·라이트 4장, 언어별 예시, 태그 단추는 `data-action`으로, 고정 대기 대신 장면 대기(레일 태그, 화면 안 그림, 상한과 경고) | R12 |
| `scripts/screenshot-pictures.mjs` | 생성 | 예시 북마크 12개의 직접 그린 SVG 그림(640×360) | R12 |
| `tests/unit/request-limiter.test.ts` | 생성 | 동시 개수·순서, cancel이 대기 요청을 실행하지 않고 진행 중 요청을 끊음, 늦은 성공 처리 | R1 |
| `tests/unit/web-previews.test.ts` | 수정 | `</head>`에서 멈춤, 스크립트·주석·속성 값 안의 `</head>`에서는 멈추지 않음, `cancelAll`, 캐시 쓰기 모음, `close()` 뒤 쓰지도 받지도 않음, 기존 캐시 확인에 `flush` | R1 R3 R4 |
| `tests/unit/playlist-thumbnails.test.ts` | 수정 | `cancelAll`, 캐시 쓰기 모음, `close()` 뒤 쓰지도 묻지도 않음, 기존 캐시 확인에 `flush`, 실패한 요청은 `forgetFailures()` 전까지 다시 보내지 않음 | R1 R2 R3 |
| `tests/unit/photo.test.ts` | 수정 | 가짜 IndexedDB로 사진 읽기·DB 열기 실패, IndexedDB 없음, 읽지 못한 사진 지우기와 지우기 실패 | R6 |
| `tests/unit/manifest.test.ts` | 수정 | 최소 크롬 116 | R7 |
| `tests/e2e/web-previews.spec.ts` | 수정 | 끈 뒤 요청 없음과 다시 켜면 다시 요청(R1), 끄기 단추로 접근을 돌려주는 동안·거둔 알림 뒤 권한을 묻는 동안 스크롤해도 요청 없음(R1), 북마크 150개와 폴더 안 40개에서 화면 근처만·스크롤하면 더(R2), 다시 불러오기 전 캐시 쓰기 기다림 | R1 R2 R3 |
| `tests/e2e/reset.spec.ts` | 수정 | 결과가 막 들어온 때(동기화 저장소를 비우는 중) '모두 초기화'하면 다시 연 뒤 `storage.local`이 비어 있음 | R3 |
| `tests/e2e/youtube.spec.ts` | 수정 | 다시 불러오기 전 재생목록 캐시 쓰기 기다림 | R3 |
| `tests/e2e/boot.spec.ts` | 생성 | 동기화 저장소 실패 안내(한국어)와 다시 열기, 첫 그리기 실패(영어)와 그동안 막힌 단축키·Enter로 다시 열기, 북마크 변경으로 앞지른 load의 실패, 사진 읽기 실패 알림 한 번 | R5 R6 |
| `tests/e2e/welcome.spec.ts` | 수정 | 공지 이름 두 줄(소스 공개, Source available), 머리 주석 | R9 |
| `tests/e2e/fixtures.ts` | 수정 | 시험 묶음 target `chrome116` | R7 |
| `LICENSE` | 생성 | 맨 위 `Required Notice:` 줄과 PolyForm Noncommercial 1.0.0 전문(공식 저장소 1.0.0의 파일 그대로) | R8 |
| `README.md` | 생성 | 한국어·영어: 소개, 기능, 데이터가 머무는 곳, 바깥 요청(방침과 같은 문장), 권한, 직접 빌드·시험(Node.js 22(22.12 이상)·24·26 이상), 라이선스, 작업 방식 문서 | R8 |
| `docs/PRIVACY.md` | 수정 | 한국어·영어: localStorage 항목(폴더 창 위치·크기, 최근 옮긴 폴더, 단축키 안내 표시), 요청이 개발자 서버를 거치지 않음, 대표 이미지는 다른 호스트일 수 있음, 재생목록 이미지는 `*.ytimg.com`, 다시 확인 주기, 보이는 북마크만 요청·끄면 끊음, 초기화의 화면 설정(언어 제외) | R13 |
| `docs/PUBLISH_GUIDE.md` | 수정 | 올릴 스크린샷 파일(영어판·한국어판)과 올리는 법 | R12 |
| `docs/STORE.md` | 수정 | 제출 순서의 스크린샷 파일, 언어 줄의 스크린샷 문장 | R12 |
| `docs/ROADMAP.md` | 수정 | 075 항목 `[x]`(075), 이 작업의 일곱 항목 `[x]`(076) | R10 |
| `docs/DECISIONS.md` | 수정 | 002 항목의 최소 크롬(24줄), 스크린샷 줄(061 절), 076 절 | R7 R10 R12 |
| `docs/HANDOFF.md` | 수정 | 출시 자료 줄의 스크린샷 네 장, 머리말에 076(077 병합 뒤), 확인 줄의 시험 수(단위 444개, 브라우저 261개) | R10 R11 R12 |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 첫 상태 줄에 076(077 병합 뒤), §8 `getContexts`(Chrome 116+), §17 스토어 스크린샷 줄 | R7 R10 R12 |

## 설계와 달라진 점

- 실행: 워크트리 다섯에서 나눠 구현하고 한 브랜치에 cherry-pick으로 합쳤다(미리보기, 시작 실패, README·환영 문구, 스크린샷, 방침). LICENSE·최소 크롬·기록 문서는 A가 했다.
- 작업 중에 075가 병합돼 076 브랜치를 그 위로 옮겼다(rebase). README·환영 문구 커밋을 합칠 때 `tests/e2e/welcome.spec.ts`가 075의 환영 제목 줄과 붙어 충돌했고, 두 줄을 모두 살려 풀었다.
- 영향 범위에 없던 새 파일: `cache-writer.ts`, `preview-watch.ts`, `start-failure.ts`, `scripts/screenshot-pictures.mjs`. `gallery.ts`에서 바뀌는 곳을 줄이고 긴 그림 정의를 나누려는 것이다. `render.ts`는 바꾸지 않았다.
- R2의 관찰 대상은 종이가 아니라 타일(`.card`, `.folder-card`)이다. 둘 다 `content-visibility: auto`라 화면 밖 타일 안의 종이는 그려지지 않기 때문이다. 폴더 타일은 그 안에서 보이는 종이(`checkVisibility()`)만 요청한다.
- R1: 끄기 단추는 사이트 접근을 돌려주기 전에, `chrome://extensions`에서 거둔 때는 알림을 받자마자 요청을 멈춘다(설계는 끌 때 멈춤). 그 사이 나간 요청이 접근 없이 실패해 하루 실패로 남는 것을 막는다.
- R2: 실패한 재생목록 요청은 저장하지 않는 대신 이 페이지에서 기억해, 다시 불러올 때·켤 때·썸네일을 바꿀 때만 다시 묻는다(076 전의 주기). 재생목록도 온라인일 때만 묻는다. 검색으로 자리만 옮긴 타일은 다시 관찰·색인하지 않는다.
- R3: 페이지를 닫을 때(`pagehide`) 모아 둔 캐시를 쓰는 처리를 더했다(설계는 잃어도 된다고 했음).
- R5: 첫 그리기 실패 안내를 첫 `load()` 호출이 아니라 `load()` 안에 두었다. 처음 load가 도는 중 북마크가 바뀌면 다음 load가 처음 그리기 때문이다. 덮개가 떠 있는 동안 페이지의 키를 막는다.
- R6: 사진 알림은 첫 그리기의 알림 사슬에 넣었다. 환영 화면·초기화·가져오기 알림이 있으면 그 페이지에서는 보이지 않고, 사진 알림이 있으면 단축키 안내를 미룬다(알림 줄은 하나). 읽지 못한 동안 썸네일을 바꾸면 DB의 옛 사진도 지운다. IndexedDB 자체가 없는 환경만 알림이 없다.
- R12: 파일 이름은 영어 `screenshot-1`·`screenshot-2`, 한국어 `screenshot-ko-1`·`screenshot-ko-2`.
- R13: `docs/STORE.md`의 개인정보 답은 바꾼 방침과 어긋나지 않아 그대로 두었다. 네트워크 요청 첫 문장은 '해당 사이트로 바로 갑니다' 대신 '개발자의 서버를 거치지 않습니다'로 쓰고, '내부망 주소는 요청하지 않습니다'는 북마크와 대표 이미지 주소로 좁혔다(리다이렉트는 따라가되 응답을 읽지 않음).
- 1차 리뷰 뒤 main(077 병합)을 이 브랜치에 병합했다(`e1b6a82`, 충돌 없음).
- HANDOFF 머리말과 PROJECT_CONTEXT 첫 상태 줄은 077이 고치는 줄이라 처음에는 그대로 두었고, 077이 병합된 뒤 076을 더했다. HANDOFF는 그 밖에 이 작업으로 틀리게 된 스크린샷 줄과 확인 줄의 시험 수만 고쳤다.
