# 076 FIXES

## ISSUE-001

- 수정(57320b3): '모두 초기화'는 `storage.local`을 비우기 직전에 웹 미리보기와 재생목록 fetcher를 닫는다(`src/gallery/gallery.ts`의 `reset`).
  - `CacheWriter.close()`(`src/gallery/cache-writer.ts`): 모아 둔 결과와 타이머를 버린다. 그 뒤로는 `write`·`flush`가 아무것도 쓰지 않는다. 이미 보낸 쓰기는 storage가 차례대로 처리하므로 비우기보다 먼저 끝난다.
  - `WebPreviews.close()`·`PlaylistThumbnails.close()`: 요청을 멈추고(`cancelAll`), writer를 닫는다. 그 뒤 `request()`는 묻지 않고 null(재생목록은 undefined)을 돌려준다.
  - 단위 시험 두 개를 더했다. 닫으면 모아 둔 결과를 쓰지 않고, 새로 받지도 않는지 본다.
  - 브라우저 시험을 더했다(`tests/e2e/reset.spec.ts`). 동기화 저장소를 비우는 중에 결과가 들어오게 하고 '모두 초기화'한 뒤, 다시 연 페이지에서 `storage.local`이 비어 있는지 본다.
  - 고치기 전 코드로 돌리면 이 브라우저 시험이 실패한다(`og:` 열쇠가 남음).
  - 함께 고친 문서: DESIGN R3(완료 조건, 설계와 이유, 검증 방법), DECISIONS 076 절.

## ISSUE-002

- 수정(57320b3): `holdPreviews()`(`src/gallery/gallery.ts`)를 더했다.
  - 요청을 먼저 멈추고, 바뀌는 동안 `previewsHeld`를 올려 둔다. 그동안 `requestPreviewsOf`는 요청하지 않는다.
  - 끄기 단추(`permissions.remove`)와 거둔 알림(`onRemoved` 뒤 `permissions.contains`)을 모두 이것으로 감쌌다.
  - 두 일이 겹쳐도 세는 수라서, 둘 다 끝나야 풀린다.
  - 브라우저 시험을 더했다(`tests/e2e/web-previews.spec.ts`의 "no page is asked for while access to websites is being given back…"). `remove`와, 거둔 뒤의 `contains`를 1.5초 걸리게 했다. 그동안 스크롤해도 새 요청은 0이다.
  - 막지 않은 코드로 돌리면 실패한다. 단추 쪽에서 32개, 거둔 쪽에서 58개가 나간다.
  - 함께 고친 문서: DESIGN R1(설계와 이유, 검증 방법), DECISIONS 076 절.

## ISSUE-003

- 수정(57320b3): R5를 실제 동작에 맞췄다.
  - 안내가 뜨는 때는 둘이다. 동기화 저장소(태그, 썸네일, 폴더 색·꾸미기·모양)를 열지 못할 때와, 첫 그리기가 실패할 때다.
  - `storage.local`의 미리보기 캐시와 폴더 기록은 076 전(main)부터 try/catch로 감싸 그것 없이 열었다(`git show main:src/gallery/gallery.ts`의 `playlistThumbnails.load`·`webPreviews.load`·`keptFolders`). 캐시와 기록일 뿐이라 그대로 둔다.
  - 함께 고친 문서: DESIGN R5(완료 조건, 설계와 이유, 검증 방법), DECISIONS 076 절 '시작 실패'.

## ISSUE-004

- 수정(57320b3): `readStart`는 새 조각에서 `</head>` 글자를 찾으면 `holdsHeadEnd()`로 다시 확인한다.
  - 그때까지 읽은 HTML을 태그 읽기(`tags`, 이미지를 찾을 때와 같은 것)로 읽는다.
  - 주석, 스크립트·스타일·제목·textarea 안, 속성 값이 아닌 진짜 head 끝 태그일 때만 멈춘다.
  - `tags`는 head 끝 태그를 `end: true`로 알린다. `findPreviewImage`는 그것을 건너뛴다.
  - 단위 시험을 더했다. 스크립트 문자열·주석·속성 값 안의 `</head>`를 지나 다음 조각의 og:image를 찾고, 진짜 `</head>`에서 멈춘다(조각 3개). 같은 조각에 진짜 끝이 있으면 조각 1개에서 멈춘다.
  - 고치기 전 코드로 돌리면 이 단위 시험이 실패한다.
  - 함께 고친 문서: DESIGN R4(완료 조건, 설계와 이유, 검증 방법), DECISIONS 076 절.

## ISSUE-005

- 수정(57320b3): `docs/HANDOFF.md` 확인 줄의 시험 수를 단위 444개, 브라우저 261개로 고쳤다.
  - 수는 이번 수정까지의 `npx vitest run` 결과와 `npx playwright test --list`의 Total이다.
  - 077이 병합돼 HANDOFF 머리말에도 076을 넣었다(001~077, 076의 결정은 ROADMAP·DECISIONS에 있음).
  - PROJECT_CONTEXT 첫 상태 줄에도 076을 더했다.
  - 함께 고친 문서: DESIGN의 다른 작업과 겹침·영향 범위, IMPLEMENTATION.

## ISSUE-006

- 수정(57320b3): DECISIONS 076 절 '시작 실패'의 목록에서 사진 저장소를 뺐다. 목록은 이제 동기화 저장소(태그, 썸네일, 폴더 색·꾸미기·모양)다.
  - `storage.local`의 캐시·폴더 기록과 사진은 그것 없이 연다는 줄을 더했다.

## ISSUE-007

- 수정(57320b3): README의 Node 버전 문구를 vitest 5.0.5의 engines에 맞췄다.
  - 한국어: "Node.js 22(22.12 이상)·24·26 이상 중 하나"
  - 영어: "Node.js 22 (22.12 or later), 24, or 26 and later"
  - DECISIONS 076 절의 README 줄도 같게 고쳤다.
