# 019 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/playlist-thumbnails.ts` | 생성 | `PlaylistThumbnails`: oEmbed 요청, `storage.local` 캐시(`ytpl:<ID>`, 찾음 30일·없음 1일, 네트워크 오류·응답 읽기 중 끊김은 캐시 안 함, 미래 시각은 만료, 읽은 썸네일 재검사), 같은 ID 요청 공유, 동시 4개 | R1, R2, R3, R4, R7 |
| `src/gallery/youtube.ts` | 수정 | `playlistOnlyId`, `playlistOembedUrl`(ID로 만든 재생목록 주소), `isYouTubeImageUrl`(https·`*.ytimg.com`만) | R1, R2, R5 |
| `src/gallery/render.ts` | 수정 | `setExtraThumbnail`(카드를 만들 때 캐시된 재생목록 썸네일), `setCardThumbnail`(그려진 카드에 나중에 붙임) | R1, R7 |
| `src/gallery/gallery.ts` | 수정 | 캐시 불러오기와 `setExtraThumbnail` 등록, 불러올 때마다 모르는 재생목록 요청(`requestPlaylistThumbnails`)과 해당 카드에 붙이기 | R1, R3 |
| `tests/unit/playlist-thumbnails.test.ts` | 생성 | 캐시·만료·오류·네트워크 실패·응답 끊김·요청 공유·동시 4개·잘못된 저장값·ytimg가 아닌 저장값·미래 시각 | R2, R3, R4 |
| `tests/unit/youtube.test.ts` | 수정 | `playlistOnlyId`, `playlistOembedUrl`, `isYouTubeImageUrl` | R2, R5 |
| `tests/e2e/youtube.spec.ts` | 수정 | 기존 시험: 재생목록 oEmbed 404면 대체 아트·요청 1번. 새 시험: 바깥·패널·검색에서 재생목록 썸네일, ytimg가 아닌 값은 무시, 영상·일반 링크는 요청 없음, 다시 열면 캐시에서(요청 0), 저장 값 | R1, R2, R3, R4, R5, R7 |
| `docs/DECISIONS.md` | 수정 | 권한(host 권한 불필요), 004 문구, 019 절 | R1~R7 |
| `docs/HANDOFF.md` | 수정 | 019 상태, 시험 수(단위 199, 브라우저 79), 다음 번호 020, 2단계 1번 끝남 | R8 |

## 설계와 달라진 점

- 없음.
