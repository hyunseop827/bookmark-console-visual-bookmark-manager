# 003 북마크 카드 렌더링 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/manifest.json` | 수정 | `permissions: ["bookmarks"]` | R9 |
| `src/gallery/bookmarks.ts` | 생성 | 트리 평탄화, 표시용 호스트(유니코드)·제목·메타, 공백·보이지 않는 글자 다듬기(끝의 이형 선택자·태그 글자 유지), 북마클릿·링크로 열 수 있는지 판정 | R1~R4 |
| `src/gallery/punycode.ts` | 생성 | Punycode 라벨 디코더, 호스트 유니코드 변환(한글·한자·가나·`-`만 허용, ASCII 섞임·닮은 글자 제한, 그 밖은 그대로) | R2 |
| `src/gallery/fallback-art.ts` | 생성 | 첫 글자(`Intl.Segmenter`, 서식 문자 무시, 여러 글자 대문자 방지), 호스트 해시 색상 | R2, R3 |
| `src/gallery/render.ts` | 생성 | 카드 요소 만들기(`textContent`, 메타는 `displayMeta`), 빈 목록 메시지 | R2, R4, R5, R6 |
| `src/gallery/gallery.ts` | 수정 | 로드·그리기·개수 표시, 북마크 이벤트 디바운스 다시 그리기, 가져오기 중 무시, 늦은 이전 로드 버림, http(s) 아닌 카드를 `tabs.create`로 열기 | R1, R4, R7, R8 |
| `src/gallery/index.html` | 수정 | 개수 표시 `#count` | R1 |
| `src/gallery/gallery.css` | 수정 | 카드 그리드, 유리 카드, 16:9 대체 아트, 글로우, `content-visibility`, 동작 줄이기 | R2, R8 |
| `tests/unit/bookmarks.test.ts` | 생성 | 평탄화·표시 제목·호스트·메타·다듬기·북마클릿·링크 판정 시험 | R1~R4 |
| `tests/unit/punycode.test.ts` | 생성 | Punycode 디코딩·잘못된 입력·허용 목록(ASCII 섞임·닮은 글자·보이지 않는 글자·결합 부호 시작) 시험 | R2 |
| `tests/unit/fallback-art.test.ts` | 생성 | 첫 글자(서식 문자·여러 글자 대문자 포함)·색상 시험 | R2, R3 |
| `tests/unit/manifest.test.ts` | 수정 | 권한이 `bookmarks`뿐인지 | R9 |
| `tests/e2e/cards.spec.ts` | 생성 | 실제 북마크로 카드·내부 URL 열기·빈 상태·실시간 반영·3,000개 시험 | R1, R2, R4~R8 |

## 설계와 달라진 점

없음(ISSUE-001~015 수정 내용은 DESIGN.md에 반영).
