# 004 유튜브 썸네일 — 설계

## 요청

> 순차적으로 진행하되, 일단 끝까지 하는 걸 목표로합니다. 병합도 알아서 합니다. 원격도 설정했으니, 병합 후 푸쉬까지 합니다.
> 결정사항은 일단 추천안대로 하고, 이후 한번에 설명합니다.

작업 목록의 4번 항목: "유튜브 썸네일 (`feature`): 영상 URL을 파싱해(§13 형식들) `ytimg` 썸네일을 씁니다. 4:3 띠는 `object-fit: cover`로 잘라 냅니다."
프로젝트 설명 §6 "`https://i.ytimg.com/vi/<VIDEO_ID>/hqdefault.jpg`. 표시만 하므로 권한 불필요", §13 파싱 대상 "`watch?v=`, `youtu.be/`, `shorts/`, `live/`, `embed/`, `m.` / `music.` 서브도메인, `list=`(재생목록)", §10 "이미지는 lazy loading한다".

## 목표

유튜브 영상 북마크 카드에 영상 썸네일이 보인다.

## 완료 조건

- R1: 다음 형식의 URL에서 11자 영상 ID(`[A-Za-z0-9_-]`)를 찾는다: `youtube.com/watch?v=`(다른 쿼리와 순서 무관), `youtu.be/<ID>`, `/shorts/<ID>`, `/live/<ID>`, `/embed/<ID>`, `/v/<ID>`. 호스트는 `youtube.com`, `www.`, `m.`, `music.`, `youtube-nocookie.com`(`www.` 포함), `youtu.be`(`www.` 포함)이고 http·https만.
- R2: `list=`가 있으면 재생목록 ID도 찾는다. 재생목록만 있는 URL(`/playlist?list=`)은 유튜브 링크로 알아보지만 이번에는 썸네일이 없다(대체 아트).
- R3: 그 밖의 URL(채널·검색·홈, ID가 11자가 아니거나 허용 밖 글자, 비슷한 다른 도메인, http(s) 아닌 것, 잘못된 URL)은 유튜브 영상으로 보지 않는다.
- R4: 영상 카드는 `https://i.ytimg.com/vi/<ID>/hqdefault.jpg`를 16:9 썸네일 영역에 `object-fit: cover`로 채운다(4:3 위아래 검은 띠가 잘림).
- R5: 썸네일을 못 받거나(오류) 지워진 영상의 120×90 회색 대체 이미지가 오면 이미지를 지우고 대체 아트를 그대로 보인다. 받는 동안에도 대체 아트가 보인다.
- R6: 썸네일은 지연 로딩한다(화면 밖 카드의 이미지는 바로 받지 않는다).
- R7: 권한은 바뀌지 않는다(`permissions`는 `["bookmarks"]`뿐).
- R8: `npm run check`가 통과한다.

## 설계와 이유

- **파서:** `src/gallery/youtube.ts`의 `parseYouTubeUrl`. 호스트는 정확히 일치하는 목록으로만 본다(`youtube.com.evil.example` 같은 사칭을 걸러냄). `URL` 파서가 호스트를 소문자로 바꾸므로 대소문자는 상관없다. 경로의 첫 마디가 `watch`면 `v` 쿼리, `shorts`·`live`·`embed`·`v`면 둘째 마디가 ID다. 끝의 `/`는 무시된다. 재생목록 ID는 `[A-Za-z0-9_-]` 2자 이상만 받는다(빈 값·이상한 값은 버리고 영상은 살림).
- **재생목록만 있는 링크:** 썸네일은 oEmbed 호출이 필요하고, host 권한이 필요할 수 있어 8번 작업에서 따로 한다. 지금은 대체 아트.
- **이미지 표시:** 대체 아트 위에 `<img>`를 절대 위치로 겹친다. 처음에는 투명하고, 로드가 끝나면 썸네일 영역에 `card-thumb--image`를 달아 200ms 페이드로 보인다(움직임 줄이기 설정이면 바로). 그래서 느린 네트워크나 실패 때도 빈칸 없이 대체 아트가 보인다.
- **지워진 영상:** i.ytimg.com은 없는 영상에 오류 상태와 함께 120×90 회색 그림을 주는데, 크롬은 이 그림을 그려 버린다. 그래서 `load` 뒤 `naturalWidth`가 120 이하이면 지운다(진짜 hqdefault는 480×360).
- **비율:** hqdefault는 4:3이라 위아래에 검은 띠가 있다. 16:9 틀에 `object-fit: cover`로 채우면 띠가 잘린다(§13).
- **지연 로딩:** `loading="lazy"`, `decoding="async"`(§10). `referrerPolicy="no-referrer"`로 확장 페이지 주소를 유튜브에 보내지 않는다(§4 "데이터가 내 크롬 밖으로 안 나감"에 가깝게).
- **권한:** 확장 페이지의 기본 CSP는 `img-src`를 막지 않으므로 이미지 표시에 권한이 필요 없다(§6).

## 영향 범위

`src/gallery/youtube.ts`(새 모듈), `src/gallery/render.ts`(썸네일 이미지), `src/gallery/gallery.css`(이미지 스타일), 시험. 003의 카드·대체 아트 동작은 그대로.

## R별 검증 방법

- R1·R2·R3: `tests/unit/youtube.test.ts`.
- R4·R5: `tests/e2e/youtube.spec.ts`(i.ytimg.com 요청을 Playwright로 가로채 480×360·120×90·오류를 줌, 네트워크 없이).
- R6: `tests/e2e/youtube.spec.ts`의 지연 로딩 시험(영상 300개 중 요청된 썸네일이 300개보다 적음).
- R7: `tests/unit/manifest.test.ts`.
- R8: `npm run check`.
