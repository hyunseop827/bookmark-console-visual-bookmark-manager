# 076 구현 — 출시 전 정리

## 변경

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/request-limiter.ts` | 수정 | 요청마다 AbortSignal을 주는 `run(work(signal))`, 대기 요청은 실행하지 않고 진행 중 요청은 abort하는 `cancel()`(세대 번호), 멈춘 요청의 `RequestCancelled` | R1 |
| `src/gallery/web-previews.ts` | 수정 | `cancelAll()`·`flush()`, 멈춘 요청은 캐시에 넣지 않음, 캐시 쓰기는 `CacheWriter`로, `readStart`가 `</head>`에서 멈춤(조각 경계 포함) | R1 R3 R4 |
| `src/gallery/playlist-thumbnails.ts` | 수정 | fetcher가 signal을 받음, `cancelAll()`·`flush()`, 멈춘 요청은 캐시에 넣지 않음, 캐시 쓰기는 `CacheWriter`로 | R1 R3 |
| `src/gallery/cache-writer.ts` | 생성 | 결과를 1초(`SAVE_DELAY_MS`) 모아 `storage.local.set` 한 번으로 씀, `flush()`, 실패하면 메모리에만 | R3 |
| `src/gallery/preview-watch.ts` | 생성 | `watchPreviews()`: 스크롤 루트(페이지, 폴더 창 목록)마다 IntersectionObserver(`rootMargin '100% 0px'`), MutationObserver로 들어오고 나가는 타일을 따라감, 카드·종이를 URL 키·재생목록 ID로 색인(`near()`, `named()`) | R2 R3 |
| `src/gallery/gallery.ts` | 수정 | 모든 북마크를 요청하던 두 함수를 화면 근처 타일 기준(`requestPreviewsOf`·`requestPreviewsNear`·`requestPreview`)으로 바꿈, `showFetched`는 색인으로 그 북마크에만, `setPreviewsOn(false)`에서 `cancelAll`, `pagehide`에 캐시 `flush`. 저장소 열기를 `opening()`으로 감싸고 끝의 첫 `load()`가 실패하면 안내, 사진을 읽지 못했으면 알림 한 번 | R1 R2 R3 R5 R6 |
| `src/gallery/start-failure.ts` | 생성 | `showStartFailure()`: 고정 덮개와 `inert`, 제목·오류 메시지·`다시 열기`(페이지 다시 열기), 포커스. `opening()`: 실패하면 안내를 그리고 같은 오류를 다시 던짐 | R5 |
| `src/gallery/photo-store.ts` | 수정 | DB를 연 뒤 사진 읽기가 실패하면 만든 object URL을 풀고 사진 없이 열기, `readFailed()` | R6 |
| `src/gallery/messages.ts` | 수정 | `welcome.openSource`·`welcome.openSourceAbout`(소스 공개, 비상업적 이용), 새 키 `start.failed`·`start.reopen`·`photo.readFailed` | R5 R6 R9 |
| `src/gallery/gallery.css` | 수정 | 끝에 `.start-failure` 구역(상자·단추는 `.confirm-dialog` 틀 재사용), 환영 화면 주석 | R5 R9 |
| `src/gallery/welcome.ts` | 수정 | 주석(소스 공개) | R9 |
| `src/manifest.json` | 수정 | `minimum_chrome_version` 116 | R7 |
| `scripts/build.mjs` | 수정 | target `chrome116` | R7 |
| `scripts/screenshots.mjs` | 수정 | 예시 페이지 12개(대표 이미지 HTML)와 그림 12개를 route로 돌려주고 나머지는 끊음, 영어·한국어 다크·라이트 4장, 언어별 예시, 태그 단추는 `data-action`으로, 고정 대기 대신 장면 대기(레일 태그, 화면 안 그림, 상한과 경고) | R12 |
| `scripts/screenshot-pictures.mjs` | 생성 | 예시 북마크 12개의 직접 그린 SVG 그림(640×360) | R12 |
| `tests/unit/request-limiter.test.ts` | 생성 | 동시 개수·순서, cancel이 대기 요청을 실행하지 않고 진행 중 요청을 끊음, 늦은 성공 처리 | R1 |
| `tests/unit/web-previews.test.ts` | 수정 | `</head>`에서 멈춤, `cancelAll`, 캐시 쓰기 모음, 기존 캐시 확인에 `flush` | R1 R3 R4 |
| `tests/unit/playlist-thumbnails.test.ts` | 수정 | `cancelAll`, 캐시 쓰기 모음, 기존 캐시 확인에 `flush` | R1 R3 |
| `tests/unit/photo.test.ts` | 수정 | 가짜 IndexedDB로 사진 읽기 실패 경우 다섯 | R6 |
| `tests/unit/manifest.test.ts` | 수정 | 최소 크롬 116 | R7 |
| `tests/e2e/web-previews.spec.ts` | 수정 | 끈 뒤 요청 없음과 다시 켜면 다시 요청(R1), 북마크 150개와 폴더 안 40개에서 화면 근처만·스크롤하면 더(R2), 다시 불러오기 전 캐시 쓰기 기다림 | R1 R2 R3 |
| `tests/e2e/youtube.spec.ts` | 수정 | 다시 불러오기 전 재생목록 캐시 쓰기 기다림 | R3 |
| `tests/e2e/boot.spec.ts` | 생성 | 동기화 저장소 실패 안내(한국어)와 다시 열기, 첫 그리기 실패(영어), 사진 읽기 실패 알림 한 번 | R5 R6 |
| `tests/e2e/welcome.spec.ts` | 수정 | 공지 이름 두 줄(소스 공개, Source available), 머리 주석 | R9 |
| `tests/e2e/fixtures.ts` | 수정 | 시험 묶음 target `chrome116` | R7 |
| `LICENSE` | 생성 | 맨 위 `Required Notice:` 줄과 PolyForm Noncommercial 1.0.0 전문(공식 저장소 1.0.0의 파일 그대로) | R8 |
| `README.md` | 생성 | 한국어·영어: 소개, 기능, 데이터가 머무는 곳, 바깥 요청, 권한, 직접 빌드·시험, 라이선스, 작업 방식 문서 | R8 |
| `docs/PRIVACY.md` | 수정 | 한국어·영어: localStorage 항목(폴더 창 위치·크기, 최근 옮긴 폴더, 단축키 안내 표시), 요청이 개발자 서버를 거치지 않음, 대표 이미지는 다른 호스트일 수 있음, 다시 확인 주기, 보이는 북마크만 요청·끄면 끊음 | R13 |
| `docs/PUBLISH_GUIDE.md` | 수정 | 올릴 스크린샷 파일(영어판·한국어판)과 올리는 법 | R12 |
| `docs/STORE.md` | 수정 | 제출 순서의 스크린샷 파일, 언어 줄의 스크린샷 문장 | R12 |
| `docs/ROADMAP.md` | 수정 | 075 항목 `[x]`(075), 이 작업의 일곱 항목 `[x]`(076) | R10 |
| `docs/DECISIONS.md` | 수정 | 002 항목의 최소 크롬(24줄), 스크린샷 줄(061 절), 076 절 | R7 R10 R12 |
| `docs/HANDOFF.md` | 수정 | 출시 자료 줄의 스크린샷 네 장 | R12 |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | §8 `getContexts`(Chrome 116+), §17 스토어 스크린샷 줄 | R7 R12 |

## 설계와 달라진 점

- 실행: 워크트리 다섯에서 나눠 구현하고 한 브랜치에 cherry-pick으로 합쳤다(미리보기, 시작 실패, README·환영 문구, 스크린샷, 방침). LICENSE·최소 크롬·기록 문서는 A가 했다.
- 작업 중에 075가 병합돼 076 브랜치를 그 위로 옮겼다(rebase). README·환영 문구 커밋을 합칠 때 `tests/e2e/welcome.spec.ts`가 075의 환영 제목 줄과 붙어 충돌했고, 두 줄을 모두 살려 풀었다.
- 영향 범위에 없던 새 파일: `cache-writer.ts`, `preview-watch.ts`, `start-failure.ts`, `scripts/screenshot-pictures.mjs`. `gallery.ts`에서 바뀌는 곳을 줄이고 긴 그림 정의를 나누려는 것이다. `render.ts`는 바꾸지 않았다.
- R2의 관찰 대상은 종이가 아니라 타일(`.card`, `.folder-card`)이다. 둘 다 `content-visibility: auto`라 화면 밖 타일 안의 종이는 그려지지 않기 때문이다. 폴더 타일은 그 안에서 보이는 종이(`checkVisibility()`)만 요청한다.
- R3: 페이지를 닫을 때(`pagehide`) 모아 둔 캐시를 쓰는 처리를 더했다(설계는 잃어도 된다고 했음).
- R6: IndexedDB를 열 수조차 없으면 알림 없이 전과 같다(설계의 "읽지 못하면"을 DB를 연 뒤의 읽기 실패로 좁힘).
- R12: 파일 이름은 영어 `screenshot-1`·`screenshot-2`, 한국어 `screenshot-ko-1`·`screenshot-ko-2`.
- R13: `docs/STORE.md`의 개인정보 답은 바꾼 방침과 어긋나지 않아 그대로 두었다. 네트워크 요청 첫 문장은 '해당 사이트로 바로 갑니다' 대신 '개발자의 서버를 거치지 않습니다'로 쓰고, '내부망 주소는 요청하지 않습니다'는 북마크와 대표 이미지 주소로 좁혔다(리다이렉트는 따라가되 응답을 읽지 않음).
- HANDOFF는 077이 고치는 머리말·다음 번호 줄은 그대로 두고, 이 작업으로 틀리게 된 스크린샷 줄만 고쳤다.
