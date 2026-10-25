# 007 태그 붙이기와 태그 검색 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/rename.ts` | 삭제 | `inline-edit.ts`로 옮김 | R10 |
| `src/gallery/inline-edit.ts` | 생성 | 006 이름 입력란을 일반화(값·이름표·클래스·취소 시 포커스), 편집 중 카드 모든 버튼 비활성 | R1, R2, R10 |
| `src/gallery/tags.ts` | 생성 | 태그 입력 파싱·표시, 검색어 파싱, 태그 일치 판정 | R2, R5 |
| `src/gallery/gallery.ts` | 수정 | `MetadataStore`·`urlKey` 연결, 태그 편집, 검색·필터·개수·결과 없음, 태그 목록(칩 눌림 판정 `isChipActive`), 저장소 변경 반영, 경고·상태, 숨김·닫힘 때 저장, 이름·태그 편집 함께 관리 | R1~R10 |
| `src/gallery/render.ts` | 수정 | 태그 칩, 태그 편집 버튼, 버튼을 `.card-action`으로 | R1, R3 |
| `src/gallery/index.html` | 수정 | 검색란, 공간 경고, 태그 목록, 결과 없음 문구 | R5, R6, R8 |
| `src/gallery/gallery.css` | 수정 | 머리글 배치, 검색란, 경고, 태그 목록·칩, 카드 태그 칩, 버튼 일반화, 숨긴 카드 | R1, R3, R5, R6, R8 |
| `src/storage/metadata-store.ts` | 수정 | `isSaved`, 다른 데이터를 센 한도 판단, 크롬 `QUOTA_BYTES` 거부를 `quota` 오류로 | R8, R11 |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상단 상태 줄을 MVP 완료로 | — |
| `tests/unit/tags.test.ts` | 생성 | 태그 입력·검색 규칙 시험 | R2, R5 |
| `tests/unit/metadata-store.test.ts` | 수정 | 다른 데이터·크롬 한도 거부 시험 | R11 |
| `tests/e2e/tags.spec.ts` | 생성 | 태그 붙이기·저장·공유·검색·목록·지우기·원격 반영·북마클릿·공간 경고·입력기 조합 시험 | R1~R10 |

## 설계와 달라진 점

없음(ISSUE-001~003 수정 내용은 DESIGN.md에 반영).
