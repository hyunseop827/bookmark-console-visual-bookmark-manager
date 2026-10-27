# 019 ISSUES

## ISSUE-001 (차단) 접두어 없는 ytimg.com 썸네일도 받아들임

- 상태: 확인됨
- 관련 R: R2
- 위치: `src/gallery/youtube.ts` isYouTubeImageUrl(`hostname === 'ytimg.com'` 조건)
- 기대: DESIGN.md R2 "호스트가 `i.ytimg.com` 또는 `*.ytimg.com`일 때만". `https://ytimg.com/...`은 false.
- 실제: true. `docs/DECISIONS.md` 019 절은 "`ytimg.com`·`*.ytimg.com`"으로 적어 기록끼리도 다름.
- 근거: 경계 값 `isYouTubeImageUrl('https://ytimg.com/a.jpg')` → true. 위험은 작음(유튜브 소유 도메인).

## ISSUE-002 (권고) 저장소에서 읽은 썸네일 URL을 다시 검사하지 않음

- 상태: 확인됨
- 관련 R: R2
- 위치: `src/gallery/playlist-thumbnails.ts` isEntry, load
- 기대: R2 "그 때만 쓴다"에 맞게 load에서도 `isYouTubeImageUrl`로 검사.
- 실제: 저장된 `u`가 문자열이면 그대로 `<img src>`로 씀(경계 값: 저장 u `https://evil/a` → 그대로 돌려줌).
- 근거: 저장소는 이 확장만 써서 실제 위험은 낮음.

## ISSUE-003 (권고) 본문을 읽다 끊긴 요청을 "썸네일 없음"으로 하루 캐시

- 상태: 확인됨
- 관련 R: R3
- 위치: `src/gallery/playlist-thumbnails.ts` fetchThumbnail의 `response.json()` catch
- 기대: 일시적인 네트워크 오류는 다음에 다시 묻는 편이 R3의 뜻에 가까움.
- 실제: `response.json()`이 TypeError(본문 읽기 중 끊김)여도 "JSON 아님"과 같이 null로 1일 캐시.
- 근거: R3은 "요청 자체 실패"만 캐시하지 않는다고 적어 위반은 아님. 하루 동안 썸네일이 안 보일 수 있음.

## ISSUE-004 (권고) 저장 시각이 미래면 만료되지 않음

- 상태: 확인됨
- 관련 R: R3
- 위치: `src/gallery/playlist-thumbnails.ts` get
- 기대: (요청·설계가 정하지 않음) 시계를 뒤로 돌려도 영원히 유효하지 않게.
- 실제: 저장된 `t`가 지금보다 미래(1e15)면 계속 유효.
- 근거: 값은 이 코드의 `now()`로만 저장되어 권고.
