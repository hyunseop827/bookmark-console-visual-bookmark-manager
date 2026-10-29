# 022 보안 점검 반영 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| src/gallery/web-previews.ts | 수정 | `isWebImageUrl`을 `isPublicWebUrl`로 바꿔 내부망 이름·IPv4·IPv6를 거름. 이미지 후보·캐시 검사에 씀. `lookUp`은 내부망 주소를 받지 않고, 최종 주소가 내부망이면 읽지 않음. 요청에 `referrerPolicy: 'no-referrer'` | R1, R2, R3, R4 |
| src/gallery/gallery.ts | 수정 | `wantsPreview`가 `isPublicWebUrl`로 판정 | R1 |
| src/storage/thumbnail-store.ts | 수정 | `isStoredUrl`(=`normalizeThumbnailUrl` 통과)로 열 때와 다른 PC 변경 때 걸러 읽음 | R5 |
| src/gallery/bookmarks.ts | 수정 | `isOpenable`이 URL 프로토콜로 판정, 해석 불가면 이전 정규식 | R6 |
| tests/unit/web-previews.test.ts | 수정 | `isPublicWebUrl` 경계 값, 내부망 요청 안 함, 내부망 리다이렉트, 내부망 이미지 건너뜀, 캐시의 내부망 주소, 리퍼러 옵션 | R1~R4 |
| tests/unit/thumbnail-store.test.ts | 수정 | 잘못 저장된 `th.*`를 열 때·바뀔 때 무시 | R5 |
| tests/unit/bookmarks.test.ts | 수정 | `isOpenable` 변형·해석 불가 주소 | R6 |
| docs/DECISIONS.md | 수정 | 021 절에 022 결정 두 줄 | - |
| docs/HANDOFF.md | 수정 | 022 한 줄, 단위 시험 수 243 | R7 |

## 설계와 달라진 점

없음.
