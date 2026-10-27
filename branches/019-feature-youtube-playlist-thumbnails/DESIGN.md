# 019 설계 — 유튜브 재생목록 썸네일

## 요청

> 다음 작업은 뭐죠? 유튜브 재생목록 썸네일 인가요?
> 음 일단 그냥 다 해볼래? 권한 같은거 다 줄테니깐 알아서 해봐 아예 2단계 확장 목록이 뭔지 말해볼래? 한번에 작업 다 시키게
> 1, 응
> 2, 응
> 각각 알아서 리뷰 후 작업 후 메인 병합 후 푸쉬까지해서 마지막 21까지 끝내줘

(1은 사진 동기화를 권장안(로컬 저장 + 이미지 URL, 백업은 4단계)으로 하는 것, 2는 019 재생목록 썸네일 → 020 썸네일 직접 지정 → 021 웹 미리보기 순서로 이어서 하는 것에 대한 답. 이 작업은 그중 019.)

## 목표

영상 ID 없이 재생목록(`list=`)만 있는 유튜브 북마크 카드에 재생목록 썸네일을 보인다. 외부 서버 없이 유튜브 oEmbed에서 직접 받고, PC별로 캐시한다.

## 완료 조건

- R1: 영상 ID가 없고 재생목록 ID가 있는 유튜브 북마크(예: `https://www.youtube.com/playlist?list=…`) 카드는, oEmbed(`https://www.youtube.com/oembed?url=<https://www.youtube.com/playlist?list=ID>&format=json`)의 `thumbnail_url` 이미지를 대체 아트 위에 보인다. 바깥 화면·폴더 패널·검색 화면 모두 같다.
- R2: `thumbnail_url`이 `https:`이고 호스트가 `i.ytimg.com` 또는 `*.ytimg.com`일 때만 쓴다. 그 밖(다른 호스트·`http:`·빈 값·JSON 아님)은 썸네일이 없는 것으로 보고 대체 아트를 둔다.
- R3: 결과는 `chrome.storage.local`에 재생목록 ID별로 캐시한다. 갤러리를 다시 열면 캐시된 재생목록은 요청 없이 바로 보인다. 썸네일을 찾은 결과는 30일, 찾지 못한 결과(HTTP 오류, JSON이 아닌 응답, R2에 맞지 않는 값)는 1일 동안 유효하다. 네트워크 오류(요청 자체 실패, 응답을 읽다 끊김)는 캐시하지 않고 다음에 갤러리를 다시 불러올 때 다시 시도한다. 저장 시각이 지금보다 뒤인 캐시(시계를 되돌린 경우)는 만료된 것으로 본다. 캐시에서 읽은 썸네일도 R2로 다시 검사해 맞지 않으면 없는 것으로 본다.
- R4: 같은 재생목록은 한 번에 한 요청만 보낸다(북마크가 여럿이어도). 동시에 보내는 요청은 최대 4개다.
- R5: 영상 ID가 있는 링크(`watch?v=…&list=…` 포함)는 지금처럼 영상 썸네일(`i.ytimg.com/vi/<ID>/hqdefault.jpg`)을 쓰고 oEmbed를 부르지 않는다. 유튜브가 아닌 링크도 부르지 않는다.
- R6: 새 권한이 없다(manifest 그대로). oEmbed가 CORS를 허용하므로 host 권한 없이 확장 페이지에서 부른다.
- R7: 썸네일을 받지 못하거나 이미지가 깨지면 대체 아트를 그대로 두고 오류를 보이지 않는다.
- R8: 빌드·전체 시험이 통과한다.

## 설계와 이유

### 권한 (R6)

- `curl -H "Origin: chrome-extension://…"`로 oEmbed를 부르면 `access-control-allow-origin`이 그 출처로 돌아온다. 시험용 Chromium의 확장 페이지에서 `fetch`해도 권한 없이 200과 `thumbnail_url`을 받았다. 그래서 `https://www.youtube.com/*` host 권한(선택 권한 포함)을 더하지 않는다. 설치 경고도 늘지 않는다.
- 썸네일 이미지는 004처럼 `<img>`로만 보이므로 권한이 필요 없다.

### 받기와 캐시 (R1, R3, R4)

- 새 모듈 `src/gallery/playlist-thumbnails.ts`의 `PlaylistThumbnails`가 맡는다. 저장소(`get`/`set`), `fetch`, 시각을 주입받아 단위 시험한다.
  - `load()`: `storage.local`에서 키 `ytpl:<재생목록 ID>`(값 `{ u: 썸네일 URL 또는 null, t: 저장 시각 ms }`)를 모두 읽어 메모리에 둔다. 만료된 것은 없는 것으로 본다.
  - `get(id)`: 캐시된 URL(문자열), 찾지 못함(`null`), 모름(`undefined`).
  - `request(id)`: 모르면 받아 와 캐시하고 결과를 돌려준다. 같은 ID의 진행 중 요청은 함께 기다린다. 동시 요청은 4개까지이고 나머지는 차례를 기다린다.
- oEmbed에 넘기는 주소는 북마크 URL 그대로가 아니라 `https://www.youtube.com/playlist?list=<ID>`로 만든다. 그래서 `m.`·`music.` 등 여러 형태가 같은 결과를 쓰고, 추적 매개변수도 보내지 않는다.
- 응답이 JSON이 아니거나(`SyntaxError`) HTTP 오류이면 "찾지 못함"(1일)이다. `fetch` 자체가 실패하거나(오프라인 등) 응답을 읽다 끊기면(그 밖의 오류) 캐시하지 않는다(ISSUE-003).
- 저장소에서 읽은 항목의 썸네일도 R2 검사를 다시 거친다(ISSUE-002). 저장 시각이 미래인 항목은 만료로 본다(ISSUE-004).
- 저장은 결과마다 `storage.local.set` 한 번이다. `storage.local`은 쓰기 횟수 한도가 없고(§7.2는 `sync` 한도), 항목이 작다.

### 그리기 (R1, R5, R7)

- `render.ts`: 카드를 만들 때 영상 썸네일이 없으면, 갤러리가 등록한 추가 썸네일 함수(`setExtraThumbnail`)로 캐시된 재생목록 썸네일을 찾아 바로 붙인다. 그래서 다시 그리거나 새로 만든 카드도 캐시가 있으면 바로 보인다.
- 이미 그려진 카드에 나중에 붙일 때는 `setCardThumbnail(card, url)`을 쓴다. 이미지가 이미 있으면 아무것도 하지 않는다. 이미지 처리(지연 로딩, 120px 이하 대체 그림 제거, 오류 시 제거)는 004의 `addThumbnail`을 그대로 쓴다.
- `gallery.ts`: 북마크를 불러올 때마다 재생목록만 있는 북마크의 ID를 모아, 모르는 것은 `request`한다. 결과가 URL이면 그 재생목록의 카드들(바깥·패널·검색 모두 `.card[data-id]`)에 `setCardThumbnail`을 부른다.
- 카드의 서명(017)은 바꾸지 않는다. 썸네일은 카드 요소에 붙어 다시 그리기에서 유지된다.

## 영향 범위

- 새 파일: `src/gallery/playlist-thumbnails.ts`, `tests/unit/playlist-thumbnails.test.ts`
- 수정: `src/gallery/youtube.ts`(재생목록만 있는 ID, oEmbed 주소, 썸네일 URL 검사), `src/gallery/render.ts`, `src/gallery/gallery.ts`, `tests/unit/youtube.test.ts`, `tests/e2e/youtube.spec.ts`
- 문서: `docs/DECISIONS.md`(권한, 유튜브 썸네일), `docs/HANDOFF.md`
- manifest·권한·`storage.sync` 형식은 바뀌지 않는다.

## R별 검증 방법

- R1: e2e. oEmbed와 `i.ytimg.com`을 가로채 응답을 정하고, 재생목록 카드에 그 이미지가 붙는지 확인한다(바깥 화면, 폴더 패널, 검색 화면).
- R2: 단위 시험. 썸네일 URL 검사에 `https://i.ytimg.com/...`, `https://i9.ytimg.com/...`은 참, `http://i.ytimg.com`, `https://evil.example/`, `https://ytimg.com.evil.example/`, 빈 값, 문자열이 아닌 값은 거짓.
- R3: 단위 시험(가짜 저장소·시각). 성공 30일·실패 1일 만료, 네트워크 오류는 저장하지 않음, `load` 뒤 `get`. e2e로 다시 열었을 때 요청 수 0.
- R4: 단위 시험. 같은 ID 동시 `request` 두 번 → `fetch` 한 번. 10개 동시 → 동시에 진행 중인 `fetch` 최대 4.
- R5: 단위 시험(`youtube.ts`). e2e로 영상 링크·`watch?v=&list=`·일반 링크에는 oEmbed 요청이 없음.
- R6: `src/manifest.json` 변경 없음(diff), 기존 manifest 단위 시험.
- R7: e2e. oEmbed 404, 이미지 오류일 때 대체 아트, 상태 줄 빈 값.
- R8: `npm run check`.
