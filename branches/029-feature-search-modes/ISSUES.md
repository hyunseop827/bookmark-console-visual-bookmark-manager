# 029 ISSUES

## ISSUE-001 (권고) 예약 문자의 퍼센트 인코딩은 풀지 않음
- 상태: 확인됨
- 관련 R: R2
- 위치: src/gallery/search.ts `decoded`
- 기대·실제: R2 글자대로면 `%2F`·`%26` 등도 풀려 "한/글"·"a&b"로 찾혀야 하나 decodeURI라 못 찾음.
- 근거: 한글 목적은 충족. decodeURIComponent를 쓰거나 문구를 분명히.

## ISSUE-002 (권고) 범위 라디오 묶음에 방향키 이동이 없음
- 상태: 확인됨
- 관련 R: R1
- 위치: src/gallery/gallery.ts chooseSearchMode, src/gallery/index.html:317-320
- 기대·실제: radiogroup 관례(방향키 이동, 선택된 하나만 Tab)와 달리 둘 다 Tab, 방향키 없음.
- 근거: WAI-ARIA radiogroup 패턴.
