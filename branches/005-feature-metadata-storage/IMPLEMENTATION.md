# 005 메타데이터 저장 계층 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/storage/url-key.ts` | 생성 | URL 정규화(유튜브 ID·추적 매개변수·www·포트·쿼리 정렬), SHA-256 48비트 base64url 키 | R1, R2 |
| `src/storage/codec.ts` | 생성 | 태그 사전 압축 형식 인코딩·디코딩, 바이트 계산, 조각 나누기, 목록·조각 항목 만들기, 리비전 확인 조립 | R3, R5, R6 |
| `src/storage/metadata-store.ts` | 생성 | `MetadataStore`(읽기·편집·debounce 저장·최소 간격·원격 반영·오류·사용량), `normalizeTags` | R3~R9 |
| `src/manifest.json` | 수정 | `permissions`에 `storage` | R10 |
| `tests/unit/url-key.test.ts` | 생성 | 정규화·키 시험 | R1, R2 |
| `tests/unit/codec.test.ts` | 생성 | 인코딩 왕복·잘못된 데이터·조각 크기·조립 상태 시험 | R3, R5, R6 |
| `tests/unit/helpers/fake-sync-area.ts` | 생성 | 크롬 한도를 흉내 낸 메모리 `storage.sync` | R3~R8 |
| `tests/unit/metadata-store.test.ts` | 생성 | 모으기·간격·한도·오류·원격 반영·불완전 스냅샷·태그 다듬기 시험 | R3~R9 |
| `tests/unit/manifest.test.ts` | 수정 | 권한 `bookmarks`, `storage` | R10 |
| `tests/e2e/fixtures.ts` | 수정 | `installModule`이 서비스 워커와 페이지 모두 받음 | R5 |
| `tests/e2e/storage.spec.ts` | 생성 | 실제 `storage.sync`로 3,000개 저장·항목 크기·다른 화면 실시간 반영·다시 읽기 | R3, R5 |

## 설계와 달라진 점

없음.
