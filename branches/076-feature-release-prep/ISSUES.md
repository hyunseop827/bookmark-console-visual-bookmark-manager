# 076 ISSUES

## ISSUE-001 (차단) '모두 초기화' 뒤에도 미리보기 캐시가 storage.local에 다시 써짐

- 상태: 미해결
- 관련 R: R3, 기존 066 동작, R13 문서
- 위치: `src/gallery/cache-writer.ts:21-24`, `:27-39`, `src/gallery/gallery.ts:3403-3406`(pagehide 때 `webPreviews.flush()`·`playlistThumbnails.flush()`), `src/gallery/gallery.ts:2330-2363`(reset: 2348의 `storage.local.clear()` 앞에서 요청을 멈추지도, 쓰지 않은 결과를 버리지도 않음), `src/gallery/playlist-thumbnails.ts:53`, `:139`(같은 CacheWriter라 `ytpl:`도 같은 경로. 코드로만 확인)
- 기대·실제:
  - 기대: 066 기록 `docs/DECISIONS.md:416`은 "모두: … storage.local 전체(캐시, 폴더 기록)", `:417`은 "기다리던 저장이 다시 쓰지 않게"다. `docs/PRIVACY.md:18`/`:54`는 "이 확장이 저장한 모든 것을 지울 수 있습니다"다. 그러니 모두 초기화 뒤 미리보기 캐시는 0이어야 한다.
  - 실제: 초기화 직전 1초 안에 받은 결과가 CacheWriter에 남아 있다가 clear 뒤에 써진다(pagehide flush 또는 타이머). 4회 중 3회에서, 초기화 8–314ms 전에 받은 /q8–/q11의 `og:` 열쇠 4개가 다시 연 뒤 storage.local에 남았다. 다시 연 뒤 새 요청은 0이었고, 단추는 '미리보기 켜기'였다.
- 근거: main은 결과마다 바로 쓴다(`main:src/gallery/web-previews.ts:322`, `main:src/gallery/playlist-thumbnails.ts:102`의 `await this.area.set(...)`). main의 pagehide는 태그 저장소만 flush한다(`main:gallery.ts:3307`). 그래서 main에서는 초기화 전에 받은 결과가 clear 전에 써져 함께 지워진다. reset() 함수는 main과 076이 같다.

## ISSUE-002 (차단) 미리보기를 끈 뒤 권한을 돌려주는 동안 새 요청이 나감

- 상태: 미해결
- 관련 R: R1
- 위치: `src/gallery/gallery.ts:1783-1798`(`togglePreviews`: `stopPreviewRequests()` 다음 `permissions.remove`. `setPreviewsOn(false)`는 then에서야 부름), `:1729-1730`(`requestPreviewsOf`는 `previewsOn`만 봄), `:3392-3395`(onRemoved: `syncPreviewPermission()`(`:1809-1811`, permissions.contains)이 끝날 때까지 `previewsOn`이 참)
- 기대·실제:
  - 기대: R1은 "미리보기를 끄면 … 그 뒤로 … 요청이 새로 나가지 않는다"다. 설계와 이유(`DESIGN.md:84`)는 "그 사이 나간 요청이 접근 없이 실패해 하루 실패로 남지 않게"다.
  - 실제: 가짜 `permissions.remove`를 1.5초 걸리게 하고 그동안 끝까지 스크롤했다. 누르기 전 요청은 32개였고, 누른 뒤 새 페이지 요청이 30개 나갔다(/r120–/r124 등). og 캐시는 62개였다.
- 근거: 실제 크롬에서 이 틈은 `permissions.remove`(onRemoved 쪽은 `permissions.contains`)가 걸리는 짧은 시간이다. 그 틈에 타일이 화면 근처로 들어오면 코드상 요청이 나간다. onRemoved 쪽은 코드로만 확인했다. 그때는 이미 접근이 없어, 요청이 실패하면 하루 실패로 캐시될 수 있다.

## ISSUE-003 (차단) R5 문장의 storage.local 실패에 안내가 없음

- 상태: 미해결
- 관련 R: R5(기록 문서가 실제와 다름)
- 위치: `branches/076-feature-release-prep/DESIGN.md:45`, `src/gallery/gallery.ts:241-252`(재생목록·웹 미리보기 캐시 load를 try/catch로 감쌈), `src/gallery/gallery.ts:296-307`(`keptFolders` try/catch). `opening()`으로 감싼 것은 `:240`, `:269-276`의 동기화 저장소와 사진 저장소뿐이다.
- 기대·실제:
  - 기대: R5는 "저장소(동기화 저장소, `storage.local`)를 열거나 … 실패하면 … 오류 안내"다.
  - 실제: 열 때 `chrome.storage.local.get`이 실패하게 하자 ready "true", 안내 없음, 카드 1개로 정상적으로 열렸다.
- 근거: 경계 27. 캐시 없이 여는 동작이 의도라면 R5 문장(또는 설계와 이유)을 고칠 일이다.

## ISSUE-004 (권고) head 안 스크립트 문자열의 `</head>`에서도 읽기를 멈춤

- 상태: 미해결
- 관련 R: R4
- 위치: `src/gallery/web-previews.ts:234`(`HEAD_END`), `:258-262`
- 기대·실제:
  - 기대: 실제 head 끝에서 멈추는 것이다. 다만 DESIGN R4는 문자 그대로 `</head>`라고 정의하고 있다.
  - 실제: og:image보다 앞선 `<script>` 안에 문자열 `"</head>"`가 있고 이미지가 다음 조각에 있으면, 이미지를 못 찾고 '없음'으로 7일 동안 캐시한다. 076 전에는 찾았다.
- 근거: 단위 경계 10.

## ISSUE-005 (권고) HANDOFF의 시험 수가 낡음

- 상태: 미해결
- 관련 R: 없음(문서)
- 위치: `docs/HANDOFF.md:48`("단위 419개 + 브라우저 253개")
- 기대·실제:
  - 기대: 이 작업으로 바뀐 수인 441/259다. DESIGN은 "HANDOFF는 이 작업으로 틀리게 된 줄(스크린샷)만 고친다"고 했는데, 이 줄도 이 작업으로 틀리게 됐다.
  - 실제: 고치지 않았다.
- 근거: 이 줄은 075의 ffaf9f3에서 썼고, 35b51fd까지 시험 수는 바뀌지 않았다.

## ISSUE-006 (권고) DECISIONS의 시작 실패 안내 목록에 '사진 저장소'가 있음

- 상태: 미해결
- 관련 R: R6
- 위치: `docs/DECISIONS.md:538`
- 기대·실제:
  - 기대: R6과 설계대로라면 사진 저장소 실패 때는 사진 없이 연다.
  - 실제: 문서는 사진 저장소 실패도 덮개 안내를 보인다고 쓴다.
- 근거: `PhotoStore.open`은 실패를 던지지 않아 `opening(PhotoStore.open())`(`gallery.ts:270`)이 안내를 보이는 일이 없다. 경계 29에서도 확인했다.

## ISSUE-007 (권고) README의 Node 버전 문구

- 상태: 미해결
- 관련 R: R8
- 위치: `README.md:61`, `:151`("Node.js 22.12 이상")
- 기대·실제:
  - 기대: 실제로 지원하는 범위다.
  - 실제: vitest 5.0.5의 engines가 `^22.12.0 || ^24.0.0 || >=26.0.0`라 23.x와 25.x는 지원하지 않는다.
- 근거: 명령 29(`node_modules/vitest/package.json`의 engines).
