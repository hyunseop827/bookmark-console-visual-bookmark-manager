# 022 보안 점검 반영 — 설계

## 요청

> 일단 다 고쳐볼래? 내가 원하는건 그냥 빠르게 올리고 내가 계속 개발 하려고 해

(앞선 보안 점검의 M1, L1, L2, L4를 이 작업에서 고친다. L3(source map)은 출시 준비 작업 023에서 배포용 빌드로 다룬다.)

## 목표

웹스토어에 올리기 전에 보안 점검에서 찾은 문제를 막는다. 보이는 기능은 바꾸지 않고, 내부망·이상한 주소만 걸러 낸다.

## 완료 조건

- R1: 웹 미리보기는 주소의 호스트가 내부망(아래 "내부망 호스트")인 북마크의 페이지를 요청하지 않는다.
- R2: 요청한 페이지가 리다이렉트로 내부망 호스트에 도착하면 그 응답을 읽지 않고 "이미지 없음"으로 본다.
- R3: 페이지가 적은 미리보기 이미지 주소의 호스트가 내부망이면 그 주소를 쓰지 않고 다음 후보로 넘어간다. 캐시에서 읽은 이런 주소도 버린다.
- R4: 웹 미리보기 요청은 `referrerPolicy: 'no-referrer'`로 보낸다(쿠키 없음 `credentials: 'omit'`은 그대로).
- R5: `storage.sync`에서 읽은(이 PC를 열 때와 다른 PC에서 바뀔 때 모두) 썸네일 주소 `th.<키>`는 `normalizeThumbnailUrl`을 통과하는 것(http·https, 정규화 1,000자 이하)만 쓰고, 나머지는 없는 것으로 본다.
- R6: `isOpenable`은 주소를 URL로 해석해 프로토콜이 `javascript:`이면 거짓이다. 해석할 수 없는 주소는 지금처럼 앞 공백 뒤 `javascript:`로 시작하는지로 판정한다. 그 밖의 주소(`chrome:`, `file:`, `data:` 등)는 지금처럼 참이다.
- R7: `npm run check`가 통과한다.

## 설계와 이유

- 내부망 호스트(R1~R3), `src/gallery/web-previews.ts`의 `isPublicWebUrl`로 판정한다. http·https가 아니거나 해석할 수 없으면 거짓이다.
  - 이름: 점이 없는 이름(`localhost`, `intranet` 등 사내 단일 이름), `.localhost`·`.local`·`.internal`·`.lan`·`.home.arpa`·`.intranet`으로 끝나는 이름. 끝의 점은 모두 떼고 본다.
  - IPv4: `0/8`, `10/8`, `100.64/10`, `127/8`, `169.254/16`, `172.16/12`, `192.0.0/24`, `192.168/16`, `198.18/15`, `224/3`(멀티캐스트·예약·브로드캐스트). URL 해석기가 `0x7f.1` 같은 표기를 점 네 개 십진으로 바꿔 주므로 그 결과로 본다.
  - IPv6: 전역 유니캐스트 `2000::/3`(첫 묶음 `2000`~`3fff`, 네 자리)만 공개로 본다(`::1`, `fc00::/7`, `fe80::/10`, `::ffff:`로 감싼 IPv4 등은 모두 내부).
  - 이유: 공유기·사내 기기에 확장이 GET을 보내지 않게 한다. 내부망 북마크의 미리보기는 잃지만, 그런 페이지는 대개 og:image가 없고 사용자가 썸네일을 직접 지정(020)할 수 있다.
  - 남는 한계: 공개 이름이 DNS에서 내부 IP로 풀리는 경우(DNS 리바인딩)는 확장에서 알 수 없어 막지 못한다. 리다이렉트는 브라우저가 따라가므로 중간 단계 요청은 이미 나간다. 막는 것은 응답 읽기(R2)다. 리다이렉트를 `manual`로 받으면 확장 페이지에서는 이동할 곳을 볼 수 없어(불투명 응답) 흔한 http→https 이동까지 모두 잃으므로 쓰지 않는다.
- 기존 `isWebImageUrl`(http·https 검사)은 `isPublicWebUrl`로 바꿔 쓴다(쓰는 곳이 이 파일뿐). 캐시 항목 검사도 같은 함수를 쓰므로 이전에 저장된 내부망 이미지 캐시는 읽을 때 버려지고, 다음에 다시 받는다.
- R4: 요청에 `Origin: chrome-extension://<id>` 헤더가 붙는 것은 CORS fetch의 동작이라 막을 수 없다(`no-cors`로 받으면 본문을 읽을 수 없음). 리퍼러만 뺀다.
- R5: 사용자가 직접 넣은 썸네일 주소는 내부망이어도 허용한다(사용자의 선택이고 넣을 때도 그렇게 받음). 읽을 때 넣을 때와 같은 검사만 다시 한다. 통과하지 못한 항목은 지우지 않고 무시한다(다른 버전이 쓴 값일 수 있음).
- R6: 크롬은 북마크 주소를 정규화해 저장하므로 `java\tscript:` 같은 표기는 실제로 거의 없다. 해석기로 프로토콜을 보면 그런 변형도 함께 막힌다. 허용 목록으로 바꾸면 지금 열리던 주소가 막힐 수 있어 바꾸지 않는다.

## 영향 범위

- `src/gallery/web-previews.ts`(주소 판정, 요청 옵션, 최종 주소 검사), `src/gallery/gallery.ts`(`wantsPreview`), `src/storage/thumbnail-store.ts`(읽을 때 검사), `src/gallery/bookmarks.ts`(`isOpenable`)
- 시험: `tests/unit/web-previews.test.ts`, `tests/unit/thumbnail-store.test.ts`, `tests/unit/bookmarks.test.ts`

## R별 검증 방법

- R1: 단위 — `isPublicWebUrl`의 이름·IPv4·IPv6 경계 값. `wantsPreview`는 `isPublicWebUrl`을 거치는지 코드로 확인하고, `WebPreviews.request`에 내부망 주소를 주면 fetch를 부르지 않는지 단위로 확인.
- R2: 단위 — 가짜 fetch가 `url`을 `http://192.168.0.1/`로 돌려주면 결과 null, 7일 "없음"으로 저장.
- R3: 단위 — `findPreviewImage`가 내부망 og:image를 건너뛰고 다음 후보를 고름. 캐시의 내부망 주소는 `load` 뒤 `get`이 undefined.
- R4: 단위 — 가짜 fetch가 받은 init에 `referrerPolicy: 'no-referrer'`, `credentials: 'omit'`.
- R5: 단위 — `th.*`에 `javascript:`·`data:`·상대 주소·1,001자 주소를 넣고 열거나 바꿔도 `get`이 undefined, 정상 주소는 그대로.
- R6: 단위 — `javascript:`, 대소문자·앞 공백, 해석 불가 주소, `chrome:`·`file:`·`data:`·https.
- R7: `npm run check`.
