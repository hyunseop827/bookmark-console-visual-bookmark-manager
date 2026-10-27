# 021 설계 — 웹 미리보기

## 요청

> 다음 작업은 뭐죠? 유튜브 재생목록 썸네일 인가요?
> 음 일단 그냥 다 해볼래? 권한 같은거 다 줄테니깐 알아서 해봐 아예 2단계 확장 목록이 뭔지 말해볼래? 한번에 작업 다 시키게
> 1, 응
> 2, 응
> 각각 알아서 리뷰 후 작업 후 메인 병합 후 푸쉬까지해서 마지막 21까지 끝내줘

(2는 019 → 020 → 021 순서로 이어서 하는 것에 대한 답. 이 작업은 그중 021 웹 미리보기다. A가 안내한 내용은 "일반 사이트 카드에 그 페이지의 대표 이미지(`og:image`/`twitter:image`). `<all_urls>` 선택 권한을 사용자가 버튼을 누를 때 요청, 결과는 `storage.local` 캐시"였다.)

## 목표

일반 웹사이트 북마크 카드에 그 페이지의 대표 이미지를 보인다. 외부 서버 없이 사용자의 브라우저가 북마크한 사이트에서 직접 가져온다. 권한은 설치할 때가 아니라 사용자가 켤 때만 요청한다.

## 완료 조건

- R1: 머리글에 `웹 미리보기 켜기` 버튼이 있다. 누르면 그 클릭 안에서 `chrome.permissions.request({ origins: ['http://*/*', 'https://*/*'] })`를 부른다.
  - 허락하면 버튼이 `웹 미리보기 끄기`로 바뀌고 미리보기를 가져오기 시작한다.
  - 거절하면 상태 줄에 `웹 미리보기 권한을 받지 못했습니다.`를 보이고 꺼진 채로 둔다.
  - 권한 호출 자체가 오류(reject)이면 상태 줄에 `웹 미리보기를 바꾸지 못했습니다: <오류>`를 보이고 상태를 바꾸지 않는다(켜기·끄기 모두).
  - 확장을 설치할 때는 이 권한을 요청하지 않는다(manifest의 `optional_host_permissions`).
- R2: 켜져 있으면 미리보기를 가져오는 대상은 `http:`·`https:` 북마크 중 셋을 뺀 것이다. 빼는 것은 유튜브 링크(영상·재생목록), 이 PC에 사진이나 지정 주소(020)가 있는 것, 이미 캐시가 있는 것이다. 페이지를 받아 대표 이미지를 찾고, 찾으면 그 카드(같은 페이지의 카드 모두)에 보인다.
  - 페이지를 받을 때 쿠키를 보내지 않는다(`credentials: 'omit'`).
  - 대표 이미지는 차례대로 `og:image:secure_url`, `og:image`, `og:image:url`, `twitter:image`, `twitter:image:src`, `<link rel="image_src">` 중 처음 것이다.
  - 상대 주소는 최종 페이지 주소 기준으로 푼다. `http:`·`https:` 이미지 주소만 쓴다.
- R3: 페이지가 HTML(`text/html`, `application/xhtml+xml`)이 아니면 미리보기가 없는 것으로 본다. HTTP 오류도 같다. 본문은 앞 1MB까지만 읽는다. 10초가 넘으면 그만둔다.
- R4: 결과는 `chrome.storage.local`에 URL 키별로 캐시한다(`og:<URL 키>` = `{ u: 이미지 주소 또는 null, t: 저장 시각, e: 요청 실패일 때만 1 }`). 유효 기간은 다음과 같다.
  - 찾음: 30일
  - 없음(HTML 아님·HTTP 오류·대표 이미지 없음): 7일
  - 네트워크 오류·10초 초과: 1일
  - 저장 시각이 미래인 캐시는 만료로 본다. 캐시에서 읽은 이미지 주소도 `http:`·`https:`인지 다시 검사한다.
  - 갤러리를 다시 열면 캐시된 것은 요청 없이 바로 보인다.
  - 브라우저가 오프라인(`navigator.onLine`이 거짓)이면 새로 가져오지 않는다.
- R5: 같은 URL 키는 한 번에 한 요청만 보내고, 동시 요청은 4개까지다.
- R6: 썸네일 우선순위는 이 PC의 사진 > 지정 주소 > 유튜브 영상 > 재생목록 > 웹 미리보기 > 대체 아트다. 웹 미리보기 이미지를 불러오지 못하면 대체 아트를 둔다.
- R7: `웹 미리보기 끄기`를 누르면 `chrome.permissions.remove`로 권한을 돌려준다. 그러면 새로 가져오지 않고, 이미 보이던 웹 미리보기도 카드에서 내린다(캐시는 남긴다). 크롬이 권한을 돌려받지 않으면(`false`) 켜진 채로 두고 `웹 미리보기 권한을 돌려주지 못했습니다.`를 보인다.
  - `chrome://extensions` 등 다른 곳에서 권한을 거두거나 주면, 버튼과 카드가 그 상태를 따른다(`permissions.onAdded`/`onRemoved`).
- R8: manifest에는 `optional_host_permissions: ["http://*/*", "https://*/*"]`만 더한다. `host_permissions`는 없어서 설치 경고가 늘지 않는다.
- R9: 빌드·전체 시험이 통과한다.

## 설계와 이유

### 권한 (R1, R7, R8)

- `<all_urls>` 대신 `http://*/*`·`https://*/*`를 쓴다. 미리보기는 웹 페이지만 받으므로 `file:` 등은 필요 없다.
- 켤 때 크롬이 "모든 웹사이트의 데이터 읽기 및 변경" 확인 창을 띄운다. 그래서 버튼의 `title`에 "북마크한 사이트에서 대표 이미지를 직접 가져옵니다. 모든 사이트 접근 권한을 요청합니다."라고 미리 알린다.
- 권한 요청은 사용자 클릭 핸들러에서 다른 `await` 없이 바로 부른다(§8, 크롬 규칙).
- 지금 상태는 시작할 때 `chrome.permissions.contains`로 알아낸다.
- 개인정보: 요청은 사용자의 브라우저에서 북마크한 사이트로만 간다(외부 서버 없음, §4). 쿠키를 보내지 않아 로그인 상태의 페이지를 받지 않는다.

### 가져오기와 캐시 (R2~R5)

- 새 모듈 `src/gallery/web-previews.ts`:
  - `findPreviewImage(html, pageUrl)`: HTML 글을 한 번 훑어 시작 태그를 읽는 작은 스캐너다. HTML 파서가 글을 나누는 방식을 줄여 따르고, 그 가운데 `<meta>`·`<link>`로 위 순서의 대표 이미지를 찾는다. 스크립트는 실행하지 않는다. 단위 시험은 HTML 문자열로 한다.
    - `DOMParser`는 쓰지 않는다. 단위 시험 환경(Node)에 DOM이 없고, 시험 도구를 새로 들이지 않기 위해서다.
    - 건너뛰는 것: 주석(`<!-->`·`<!--->`는 그 자리에서 끝나는 빈 주석(ISSUE-009), 그 밖은 처음 나오는 `-->`나 `--!>`까지(ISSUE-010)), 선언(`<!...>`·`<?...>`), 끝 태그, `<script>`·`<style>`·`<title>`·`<textarea>`의 내용(그 요소의 끝 태그까지). 닫히지 않은 것은 페이지 끝까지다(ISSUE-004). 요소 이름은 정확히 맞아야 해서 `<title-x>`는 해당하지 않는다(ISSUE-006).
    - 속성 값: 따옴표로 묶은 값은 닫는 따옴표까지다. 그 안의 `>`·`<`는 값의 일부다(ISSUE-001·006). 따옴표 없는 값은 공백이나 `>`까지이고, 그 안의 `'`·`"`도 값의 일부다(ISSUE-007).
    - 속성 이름은 대소문자를 가리지 않고, 값의 문자 참조(`&amp;`, `&#x61;` 등)는 푼다.
    - 각 글자를 정해진 횟수만 읽으므로, 깨진 페이지도 길이에 비례하는 시간에 끝난다(1MB도 짧게, ISSUE-008). 글을 찾을 때(주석 끝, 따옴표, `>` 등) 찾을 글마다 마지막으로 찾은 자리를 기억해, 페이지에 없는 글을 주석마다 다시 끝까지 찾지 않는다(ISSUE-011).
  - `WebPreviews`: 019의 `PlaylistThumbnails`와 같은 틀이다(저장소·`fetch`·시각 주입, `load`/`get`/`request`). 다른 점은 둘이다.
    - 실패 결과도 1일 캐시한다. 죽은 사이트를 열 때마다 다시 두드리지 않기 위해서다.
    - 키는 URL 키이고 요청은 북마크 URL로 한다.
- 동시 4개 제한은 019와 같은 코드를 쓰도록 `src/gallery/request-limiter.ts`(`RequestLimiter`)로 꺼내 둘이 함께 쓴다.
- 본문 읽기: `response.body`를 1MB까지 읽고 끊는다. 문자 인코딩은 `content-type`의 `charset`이고, 없으면 UTF-8이다(대표 이미지 주소는 보통 ASCII라 인코딩에 거의 영향받지 않는다).
- 10초 제한은 `AbortController`로 한다.

### 그리기 (R2, R6, R7)

- `render.ts`의 후보 목록 끝(재생목록 뒤)에 웹 미리보기를 더한다. 갤러리가 등록하는 함수(`setWebPreview`)는 켜져 있을 때만 캐시를 돌려준다.
- 불러오기가 끝나면 그 URL 키의 카드에 이미지가 없을 때만 붙인다(019의 `setCardThumbnail`에 "유튜브 아님" 표시를 넘김). 켜고 끌 때는 모든 카드를 다시 만든다(020의 `refreshThumbnails`).

## 영향 범위

- 새 파일: `src/gallery/web-previews.ts`, `src/gallery/request-limiter.ts`, `tests/unit/web-previews.test.ts`, `tests/e2e/web-previews.spec.ts`
- 수정: `src/manifest.json`, `src/gallery/playlist-thumbnails.ts`(제한기만 꺼냄, 동작 같음), `src/gallery/render.ts`, `src/gallery/gallery.ts`, `src/gallery/index.html`(버튼, 모양은 `.new-folder`를 그대로 씀), `tests/unit/manifest.test.ts`
- 문서: `docs/DECISIONS.md`, `docs/HANDOFF.md`, `.workflow/PROJECT_CONTEXT.md`(§8 권한 정리, 상태 줄)

## R별 검증 방법

- R1·R7: e2e.
  - 실제 권한이 없는 시험 Chromium에서는 버튼이 `웹 미리보기 켜기`이고 사이트 요청이 없다.
  - 권한 창은 Playwright로 누를 수 없다. 그래서 페이지의 `chrome.permissions.request`·`contains`·`remove`를 바꿔 넣은 시험(init script)으로 확인한다. 요청한 origins, 허락하면 켜짐, 거절하면 문구, 끄면 미리보기가 내려가는 것을 본다.
  - 권한 없이 사이트를 받는 부분은 `page.route` 응답에 CORS 허용 헤더를 붙여 대신한다.
- R2·R3: 단위(`findPreviewImage`: 순서, 상대 주소, `javascript:`·`data:` 거절, 없음). 단위(`WebPreviews`: HTML 아님, HTTP 오류, 1MB 넘는 본문, 시간 초과, `credentials: 'omit'`). e2e로 대상 고르기(유튜브·지정 썸네일·`chrome:` 북마크는 요청 없음)와 같은 페이지 카드 공유.
- R4·R5: 단위(유효 기간 세 가지, 미래 시각, 다시 검사, 요청 공유, 동시 4개). e2e로 다시 열었을 때 요청 0.
- R6: e2e. 깨진 미리보기 이미지는 대체 아트. 지정 주소가 있으면 미리보기를 가져오지 않는다.
- R8: manifest 단위 시험.
- R9: `npm run check`.
