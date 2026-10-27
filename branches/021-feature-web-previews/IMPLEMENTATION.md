# 021 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/web-previews.ts` | 생성 | `findPreviewImage`(한 번 훑는 시작 태그 스캐너 `startTags`: 주석(빈 주석 `<!-->`·`<!--->`, `--!>` 끝 포함)·선언·끝 태그·스크립트·스타일·제목·텍스트 영역 내용 건너뜀(닫히지 않으면 끝까지), 따옴표 값 안 `<`·`>`, 따옴표 없는 값 안 따옴표, 길이에 비례하는 시간(찾을 글마다 마지막 자리 기억). 메타·링크 태그 순서, 상대 주소, 엔티티), `isWebImageUrl`, `WebPreviews`(쿠키 없이 받기, HTML·XHTML만, 앞 1MB, 10초, charset, `og:<키>` 캐시 30일/7일/1일, 미래 시각 만료, 재검사, 요청 공유, 동시 4개), `PREVIEW_ORIGINS` | R2, R3, R4, R5 |
| `src/gallery/request-limiter.ts` | 생성 | `RequestLimiter`(동시 요청 제한) | R5 |
| `src/gallery/playlist-thumbnails.ts` | 수정 | 동시 제한을 `RequestLimiter`로 꺼냄(동작 같음) | R5 |
| `src/gallery/render.ts` | 수정 | 후보 목록 끝에 웹 미리보기(`setWebPreview`), `setCardThumbnail`에 유튜브 여부 | R6 |
| `src/gallery/gallery.ts` | 수정 | 권한 상태(`contains`), 버튼 켜기·끄기(클릭 안에서 `request`/`remove`), 거절 문구, 권한 호출 오류·돌려받지 못함 문구, `onAdded`/`onRemoved` 따라가기, 대상 고르기(`wantsPreview`), 오프라인이면 받지 않음, 받으면 카드에 붙이기, 켜고 끌 때 카드 다시 만들기 | R1, R2, R4, R6, R7 |
| `src/gallery/index.html` | 수정 | 머리글 `웹 미리보기` 버튼(설명 `title`, `aria-pressed`) | R1 |
| `src/manifest.json` | 수정 | `optional_host_permissions: ["http://*/*", "https://*/*"]` | R8 |
| `tests/unit/web-previews.test.ts` | 생성 | 태그 순서·속성·엔티티·상대 주소·거절·주석/스크립트, 값 안 `<`·`<title-x>`·따옴표 없는 값 안 따옴표·1MB 깨진 페이지 시간(한쪽 끝만 쓰는 주석 10만 개 포함), 쿠키 없음·최종 주소, HTML 아님·HTTP 오류·이미지 없음 7일, 실패 1일, 시간 초과, 1MB, charset, 요청 공유·동시 4개, 잘못된 캐시 | R2, R3, R4, R5 |
| `tests/unit/manifest.test.ts` | 수정 | 설치 때 host 권한 없음, 선택 권한 목록 | R8 |
| `tests/e2e/web-previews.spec.ts` | 생성 | 권한 없을 때 버튼·요청 없음, 거절 문구, 허락하면 대상만 한 번씩 받아 같은 페이지 카드에 보임, 깨진 이미지·지정 주소·유튜브, 다시 열면 캐시, 끄면 내려감, 오프라인, 권한 호출 오류·돌려받지 못함 문구 | R1, R2, R4, R6, R7 |
| `docs/DECISIONS.md` | 수정 | 권한, 021 절 | R1~R8 |
| `docs/HANDOFF.md` | 수정 | 021 상태, 시험 수(단위 236, 브라우저 85), 다음 번호 022, 2단계 끝남 | R9 |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄(2단계 끝남), §8 선택 권한 정리(유튜브 권한 불필요, http(s)만) | R8 |

## 설계와 달라진 점

- 대표 이미지 찾기는 `DOMParser` 대신 작은 태그 읽기다. 리뷰(ISSUE-001·004) 뒤 `DESIGN.md`의 설계와 이유에 반영했다.
- 버튼 모양은 `.new-folder`를 그대로 써서 `gallery.css`는 바꾸지 않았다. `DESIGN.md` 영향 범위를 고쳤다.
- 권한 창은 Playwright로 누를 수 없다. 그래서 e2e는 페이지의 `chrome.permissions`를 바꿔 넣고, 사이트 응답에 CORS 허용 헤더를 붙여 실제 권한을 대신했다(`DESIGN.md` R별 검증 방법대로).
