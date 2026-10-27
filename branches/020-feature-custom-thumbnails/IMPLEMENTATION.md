# 020 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/storage/thumbnail-store.ts` | 생성 | `normalizeThumbnailUrl`(빈 값·형식·정규화한 길이 1,000자 검사, 20,000자 넘는 입력은 정규화 전 거절), `ThumbnailStore`(`storage.sync`의 `th.<키>` 읽기·바로 쓰기·지우기, 용량 검사(항목당·전체·항목 수, 태그 문서용 16개 남김), 쓰기 전 메모리 반영과 실패 시 되돌림, 다른 PC 변경 알림) | R2, R3, R9 |
| `src/gallery/photo-store.ts` | 생성 | `fitWithin`, `checkPhotoFile`, `preparePhoto`(1280×720 안, WebP 0.85), `PhotoStore`(IndexedDB `bookmark-gallery`/`photos`, 객체 URL) | R4, R6, R7 |
| `src/gallery/thumbnail-editor.ts` | 생성 | 카드 위 편집 판(주소·적용·사진 올리기·자동으로·안내·경고), 브라우저 URL 검사 끔(`noValidate`), 카드 잠금, Esc·판 밖 닫기, 페이지 초점이 나간 동안은 닫지 않음, 처리 중 비활성, 사진이 있으면 같은 주소도 적용(사진 지움) | R1, R2, R4, R6, R8 |
| `src/gallery/render.ts` | 수정 | 썸네일 후보 목록(지정 → 유튜브 영상 → 재생목록)과 실패 시 다음 후보, 120px 규칙은 유튜브만, `setCustomThumbnail`, `🖼` 버튼 | R1, R5 |
| `src/gallery/gallery.ts` | 수정 | 썸네일 주소·사진 저장소 열기, 지정 썸네일 등록, `thumb` 편집 종류와 판 열기, 주소 적용 시 사진 지우기, 자동으로, 바뀐 URL 키의 카드 다시 만들기(편집 중이면 끝난 뒤), 다른 PC 변경 반영 | R1~R7 |
| `src/gallery/gallery.css` | 수정 | `🖼` 버튼(왼쪽 위), 편집 판 | R1 |
| `src/manifest.json` | 수정 | `unlimitedStorage` | R9 |
| `tests/unit/thumbnail-store.test.ts` | 생성 | 주소 검사(정규화한 길이), `th.*`만 읽기, 바로 쓰기·지우기·알림 한 번, 다른 PC 변경, 용량 초과(전체·항목당·항목 수), 쓰기 실패 시 되돌림 | R2, R3, R9 |
| `tests/unit/photo.test.ts` | 생성 | `fitWithin`, `checkPhotoFile`(형식, 20MB) | R4 |
| `tests/unit/manifest.test.ts` | 수정 | 권한 목록에 `unlimitedStorage` | R9 |
| `tests/e2e/custom-thumbnails.spec.ts` | 생성 | 편집 판·잠금·Esc·판 밖, 주소 검사 문구, 같은 페이지 공유·동기화 저장, 작은 이미지 유지, 깨진 주소 → 유튜브, 다른 PC 변경, 자동으로, 사진(잘못된 파일 경고, 1280×640으로 줄임, IndexedDB, 다시 열어도 유지, 주소보다 우선, 주소 적용 시 사진 지움, 같은 주소 적용도 사진 지움, 자동으로 사진 지움) | R1~R8 |
| `docs/DECISIONS.md` | 수정 | 사진 동기화 결정, 권한, 020 절 | R1~R9 |
| `docs/HANDOFF.md` | 수정 | 020 상태, 시험 수(단위 215, 브라우저 81), 다음 번호 021, 정할 것에서 사진 동기화 뺌 | R10 |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | §14 사용자 사진 동기화 전략 체크(020) | R9 |

## 설계와 달라진 점

- `ThumbnailStore.set`은 쓰기 전에 메모리를 먼저 바꾸고, 쓰기가 실패하면 되돌린다. `storage.onChanged` 메아리가 쓰기 완료보다 먼저 와도 변경으로 세지 않게 하려는 것이다(설계의 "메아리는 무시"를 지키는 방법).
- 편집 판 폼은 `noValidate`다. `type="url"` 입력란의 브라우저 검사가 R2의 문구 대신 브라우저 풍선을 띄우기 때문이다.
- 사진 저장 실패 문구는 다른 편집기와 같은 틀(`썸네일을 바꾸지 못했습니다: <오류>`)이다. `DESIGN.md`에 반영했다.
- `.workflow/PROJECT_CONTEXT.md` §8은 이미 `unlimitedStorage`를 적고 있어 고치지 않았다.
