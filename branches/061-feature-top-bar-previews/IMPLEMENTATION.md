# 061 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/gallery.css` | 수정 | 머리글을 화면 폭 sticky 상단 바로(`:467`, z 40), 유리판·아래 테두리는 `::before`(`:480`). 시계 30px, 검색 알약 위 여백 없앰, 720px 이하 두 줄 간격. 독 `top`을 바 높이 + 16px(`:1182`). 폴더 창 최소·최대 높이를 바 아래 높이로(`.folder-window`, `:2188`). 페이지 안 요소만 `scroll-margin-top`(`:118`, 바 안 단추에 포커스해도 스크롤 안 함). 만든 이 줄(`:210`) | R1, R3, R4 |
| `src/gallery/gallery.ts` | 수정 | `syncDockTop`(`:809`)이 `--bar-height`를 재고, 바 높이가 바뀌면 열린 창을 다시 맞춤(`fit`). `barBottom`(`:826`)을 창 `area().top`으로. 유튜브 썸네일 훅은 미리보기가 켜졌을 때만(`:203`). 재생목록 요청도 켜졌을 때만(`:406`), 켤 때 시작(`:1298`). 늦게 받은 그림은 카드와 폴더 종이에도(`showFetched` `:424`). `refreshThumbnails`(`:1338`)가 폴더 타일도 다시 만들고 독을 새로 그림 | R1, R2, R5, R6 |
| `src/gallery/folder-window.ts` | 수정 | `clampRect`·`defaultRect`·`maximizedRect`·`cascadeRect`에 `top`(없으면 0), 창 틀이 `top`을 넘겨받음, `fit()`을 밖으로(`:115`, `:260`). 바가 화면보다 높으면 위끝을 바 아래로(`:35`). 그려진 크기만 다르고 준 크기(`style`)가 그대로면 모서리로 바꾼 것으로 보지 않음(`:250`) | R2 |
| `src/gallery/folder-windows.ts` | 수정 | 계단식 자리에 `top`. `windowLevel`(`:90`): 앞의 30개 창만 자기 층(10~39)이라 바(40)를 넘지 않음 | R2 |
| `src/gallery/drag.ts` | 수정 | 끄는 동안 위쪽 자동 스크롤 구역을 바 아래끝부터(`:185`) | R1 |
| `src/gallery/index.html` | 수정 | 설정 패널 맨 끝에 만든 이 줄과 GitHub 링크(`:58`), 미리보기 단추 이름·설명 | R4, R5 |
| `src/gallery/messages.ts` | 수정 | `settings.credit`·`settings.creditLink`, `tools.previews*`·`previews.*`를 `미리보기`로(한국어·영어) | R4, R8 |
| `src/gallery/render.ts` | 수정 | `youtubeThumbnailUrl`을 직접 부르지 않고 `setYouTubeThumbnail` 훅 하나로. 그림이 보이면 `THUMBNAIL_SHOWN`(`:58`) 보냄. 종이에 `data-url`(`:263`), `setPaperThumbnail`(`:213`) | R5, R6 |
| `src/gallery/dock.ts` | 수정 | 고른 타일의 그림이 늦게 뜨면(`THUMBNAIL_SHOWN`, `:328`) 독 그림을 다시 복사 | R6 |
| `src/gallery/youtube.ts`, `src/gallery/playlist-thumbnails.ts` | 수정 | 머리 주석(미리보기가 켜졌을 때만) | R9 |
| `scripts/screenshots.mjs` | 수정 | 가짜 권한으로 미리보기를 켠 채 찍음 | R9 |
| `tests/e2e/fixtures.ts` | 수정 | `blockInternet`, `fakePermissions`(`:73`, web-previews.spec에서 옮김), `grantPreviews`(`:105`) | R5~R7 |
| `tests/e2e/top-bar.spec.ts` | 생성 | 바 자리·유리판·스크롤 뒤 그대로(`:30`), 바 아래 창·경고로 바가 커질 때·설정이 창 위·낮은 화면에서 창 전체가 화면 안·바 아래가 거의 없어도 자기 크기 유지(`:131`), 만든 이 줄·Tab 순서·새 탭·영어·320px(`:239`) | R1~R4, R8 |
| `tests/e2e/web-previews.spec.ts` | 수정 | 꺼진 채 유튜브 요청 0(`:78`), 켜고 끄기(`:107`), 타일·종이·창·독이 바로 바뀜(`:186`), 늦게 받은 그림이 종이·독에(`:249`) | R5~R7 |
| `tests/e2e/youtube.spec.ts`, `custom-thumbnails.spec.ts`, `redraw.spec.ts`, `tags.spec.ts` | 수정 | 유튜브 썸네일을 보는 시험은 `grantPreviews`로 시작 | R5 |
| `tests/e2e/palette.spec.ts`, `drag-sort.spec.ts`, `language.spec.ts` | 수정 | Tab 순서에 링크, 창 자리를 바 아래끝에서 계산, 폭마다 바가 화면 폭 | R2~R4 |
| `tests/unit/folder-window.test.ts` | 수정 | `top`이 있는 맞추기·처음 자리·크게·계단식, 바보다 낮은 화면 | R2 |
| `tests/unit/folder-windows.test.ts` | 생성 | `windowLevel` | R2 |
| `docs/PRIVACY.md`, `docs/STORE.md`, `docs/DECISIONS.md`, `docs/HANDOFF.md` | 수정 | 유튜브 썸네일을 미리보기 아래로, 061 절(상단 바, 만든 이, 미리보기 하나로, 기존 사용자 영향, 시험의 가짜 권한) | R9 |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄 | R9 |

## 설계와 달라진 점

- 스크롤: 처음에는 `html`에 `scroll-padding-top`을 두었으나, `/`나 설정 Esc로 바 안 단추에 포커스가 가면 페이지가 엉뚱한 곳으로 튀어 페이지 안 요소에만 `scroll-margin-top`을 둠.
- 바 높이가 페이지를 연 채 바뀌면(저장 공간 경고) 열린 창을 다시 맞춤. 설계에 없던 경우라 더함.
- 창이 31개 이상이면 맨 앞 창의 층이 바와 같아져, 앞 30개까지만 자기 층을 갖게 함(`windowLevel`).
- 직접 고른 썸네일이 바뀔 때도 `refreshThumbnails`가 폴더 종이와 독을 새로 그림(같은 함수라서).
- 리뷰 1차 뒤: 폴더 창의 CSS 최소·최대 높이를 바 아래 높이로 잼(ISSUE-001). 위 차이들은 DESIGN "설계와 이유"에 더함(ISSUE-002·003).
- 리뷰 2차 뒤: 바 아래가 거의 없거나 화면이 바보다 낮을 때 창 크기를 잃지 않고 위끝이 바 아래(ISSUE-004).
- 미리보기를 처음 켜고 받은 재생목록 썸네일·웹 미리보기가 폴더 종이와 독에도 바로 나오게 함(019·021에서는 다시 그릴 때만). `dock.ts`가 영향 범위에 더해짐.
- 미리보기 상태 알림 세 개(`previews.*`)의 글도 `웹 미리보기` → `미리보기`로 맞춤.
- 스크린샷: 예시 북마크에 유튜브가 없어 그림에서 달라지는 것은 단추 상태뿐(DESIGN의 R9 검증 방법을 그에 맞게 고침).
