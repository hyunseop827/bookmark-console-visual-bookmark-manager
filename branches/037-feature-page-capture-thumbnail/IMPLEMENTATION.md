# 037 페이지 화면으로 썸네일 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/background/capture.ts` | 생성 | 메뉴·명령 id와 제목, `isCapturable`, `isBookmarked`(URL 키 비교), `captureThumbnail`(캡처 → 줄이기 → `storePhoto` → `photos-changed` 메시지), 배지·툴팁 4초(탭마다 앞 되돌리기 취소, `badgeResets` `capture.ts:87`), `registerCaptureMenu` | R1~R4 |
| `src/background.ts` | 수정 | `onInstalled`에 메뉴 등록, `contextMenus.onClicked`·`commands.onCommand`에서 캡처 | R1 |
| `src/manifest.json` | 수정 | 권한 `activeTab`·`contextMenus`, 명령 `capture-thumbnail` | R1, R5 |
| `src/gallery/photo-store.ts` | 수정 | `preparePhoto(file: Blob)`, `openDatabase`·`completion`(`photo-store.ts:62`~), `storePhoto`(`:81`), `PhotoStore.refresh`(`:125`) | R2, R6 |
| `src/gallery/gallery.ts` | 수정 | `photos-changed` 메시지를 받아 `photos.refresh` 뒤 `onThumbnailsChanged`(`gallery.ts:1266`~), `PhotosChanged` 타입 import | R2 |
| `tests/unit/capture.test.ts` | 생성 | `isCapturable` | R3 |
| `tests/unit/manifest.test.ts` | 수정 | 명령 둘, 권한 목록 | R1, R5 |
| `tests/e2e/capture.spec.ts` | 생성 | 메뉴 등록, 저장·줄이기·바로 보임·배지·다시 열기, 실패 네 경우, 4초 안 다시 캡처 | R1~R4, R6 |
| `docs/PRIVACY.md` | 수정 | 저장 표에 캡처한 화면(한·영) | R2 |
| `docs/STORE.md` | 수정 | 등록 문안 한 마디, 권한 사유 `contextMenus`·`activeTab`, `unlimitedStorage` 사유 | R5 |
| `docs/HANDOFF.md` | 수정 | 지금 상태(화면 캡처), 작업 목록, 시험 수, 다음 번호 | — |
| `docs/DECISIONS.md` | 수정 | "화면 캡처 썸네일 (037)" | — |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄, §6 표, §8 권한 | R5 |

## 설계와 달라진 점

- 리뷰 ISSUE-001로 탭마다 배지 되돌리기를 하나만 두게 고침(설계와 이유에 적음).
