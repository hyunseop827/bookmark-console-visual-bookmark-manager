# 019 FIXES

## ISSUE-001

- 수정: `src/gallery/youtube.ts` isYouTubeImageUrl에서 `hostname === 'ytimg.com'` 조건을 빼 `*.ytimg.com`만 받는다(DESIGN.md R2와 같음). `docs/DECISIONS.md` 019 절도 "`*.ytimg.com`(`i.ytimg.com` 등)"으로 맞췄다. 시험은 `tests/unit/youtube.test.ts`에 `https://ytimg.com/a.jpg` → false를 더했다. 커밋 a8f9782.

## ISSUE-002

- 수정: `src/gallery/playlist-thumbnails.ts` isEntry가 저장된 `u`를 `isYouTubeImageUrl`로 다시 검사한다. 맞지 않으면 없는 것으로 보고 다시 묻는다. 시험은 `tests/unit/playlist-thumbnails.test.ts`의 저장값 시험에 `https://evil.example/a.jpg` 항목을 더했다. DESIGN.md R3·설계에 반영. 커밋 a8f9782.

## ISSUE-003

- 수정: `response.json()`의 오류 중 `SyntaxError`(JSON 아님)만 "찾지 못함"으로 캐시하고, 그 밖(응답을 읽다 끊김)은 요청 실패로 보아 캐시하지 않는다. 시험 "does not cache an answer cut off while it is read, but caches one that is not JSON". DESIGN.md R3·설계에 반영. 커밋 a8f9782.

## ISSUE-004

- 수정: `get`이 저장 시각이 지금보다 뒤인 항목(나이가 음수)을 만료로 본다. 시험 "counts an entry stored after now (clock set back) as expired". DESIGN.md R3·설계, DECISIONS.md에 반영. 커밋 a8f9782.
