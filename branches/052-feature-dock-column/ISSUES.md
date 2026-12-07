# 052 ISSUES

## ISSUE-001 (차단) 바깥 타일이 늘 1.25배이고 줄 끝 빈 곳이 타일 하나보다 커질 수 있음
- 상태: 수정됨
- 관련 R: R3(요청 1)
- 위치: `src/gallery/gallery.css:2030-2031` `repeat(auto-fill, minmax(var(--tile-size), calc(var(--tile-size) * 1.25)))`
- 기대: 타일이 기본 크기~1.25배 사이로 늘어 줄을 채우고 줄 끝 남는 폭이 타일 하나보다 작음.
- 실제: auto-fill은 최댓값이 정해져 있으면 그 값으로 칸 수를 세어 칸 폭이 늘 상한(작은 187.5, 보통 237.5, 큰 300). 보통 1440px 남는 폭 243.5 > 237.5, 작은 1440px 194 > 187.5, 큰 1001px 241·1366px 294, 보통 1920px 224.5. 고치기 전 고정 폭은 1440px 보통 184·작은 20.
- 근거: 경계 값. 시험은 1280·1700px만 봐 우연히 통과.

## ISSUE-002 (차단) 긴 구역 제목에 말줄임이 붙지 않고 타일이 내려감
- 상태: 수정됨
- 관련 R: R5
- 위치: `src/gallery/gallery.css:934-940`(`.section-title` nowrap·ellipsis), 부모 `.section-heading`에 `min-width: 0`(또는 overflow) 없음
- 기대: 긴 제목은 말줄임, 타일 위치 그대로.
- 실제: 'A'×88(결과 있음)에서 제목 폭 1349px, 오른쪽 1397이 타일 칸(1028)과 독(1052)을 넘음, scrollWidth=clientWidth로 말줄임 없음, `.section-tools`가 다음 줄로 밀려 `#cards` top 224→272.
- 근거: 경계 값.

## ISSUE-003 (권고) 문서·주석이 바뀐 동작과 어긋남
- 상태: 수정됨
- 관련 R: R3
- 위치: `docs/HANDOFF.md` "타일은 보기마다 고정 폭…늘거나 줄지 않음(048)", `src/gallery/gallery.css:1212-1214` `.cards` 주석 "They do not stretch to fill the row"
- 기대·실제: 바깥 목록은 이제 늘어남.
- 근거: 문서 대조.
