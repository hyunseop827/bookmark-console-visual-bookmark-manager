# 052 FIXES

## ISSUE-001
- 수정: 바깥 목록 열을 `minmax(크기, 1fr)`로(열 수는 타일 크기로 셈), 타일에 `max-width` 1.25배(`src/gallery/gallery.css`). `home.spec` "tiles keep their size…"에 타일 16개를 더하고 1001·1280·1366·1440·1700·1920px에서 첫 줄 끝 남는 폭 < 타일, 폭이 기본~1.25배인지 봄(고치기 전 코드에서 실패). DESIGN에 적음. 커밋 ac9c97c.

## ISSUE-002
- 수정: `.section-heading`을 `flex: 1 1 0`·최소 120px로 해 도구가 밀리기 전에 제목이 폭을 내주고 말줄임으로 잘림. `home.spec` "a Korean or a Latin…"에 'A'×88 검색으로 위치·말줄임·도구가 같은 줄인지 더함(고치기 전 코드에서 실패). 이 때문에 배경 누르기 시험의 누를 자리를 구역 제목 글자(`#section-crumb`)로 바꿈. DESIGN R5·설계와 이유에 적음. 커밋 ac9c97c.

## ISSUE-003
- 수정: `docs/HANDOFF.md` 타일 설명과 `.cards` 주석을 고침. 커밋 ac9c97c.

## ISSUE-004
- 수정: DESIGN 설계와 이유에 720px 이하는 160~200px이라고 적음(기록 폴더 안 DESIGN.md만). 다시 읽어 경계 값(320·500px 200)과 맞음을 확인.

## ISSUE-005
- 수정: DESIGN 설계와 이유에 열이 1.25배보다 넓으면 타일은 왼쪽에 붙고 남는 폭이 간격으로 간다고 적음(기록 폴더 안 DESIGN.md만). 다시 읽어 경계 값과 맞음을 확인.
