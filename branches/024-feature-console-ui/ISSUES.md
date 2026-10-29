# 024 ISSUES

## ISSUE-001 (차단) 토큰 밖 색 리터럴이 남음
- 상태: 확인됨
- 관련 R: R1
- 위치: src/gallery/gallery.css:508, :538, :547, :584, :1134, :1263
- 기대·실제: 모든 색이 토큰이어야 하나 리터럴 6곳(`:1263` `#ffffff`).
- 근거: R1 문구와 CSS 첫 주석.

## ISSUE-002 (차단) 다시 보이는 타일이 등장 효과를 다시 재생
- 상태: 확인됨
- 관련 R: R7
- 위치: src/gallery/gallery.css:447-448, :639-641
- 기대·실제: 설계는 새로 만든 타일만 등장. 태그·검색으로 숨겼다 풀면 display none에서 돌아오며 애니메이션이 다시 시작(12/12 running, 최대 624ms 지연).
- 근거: 쓰는 쪽에 보이는 동작이 설계와 다름. e2e는 reduced motion이라 못 잡음.

## ISSUE-003 (권고) "24번째부터 같은 지연"이 코드와 한 칸 어긋남
- 상태: 확인됨
- 관련 R: R7
- 위치: src/gallery/render.ts `Math.min(entrance, 24)`
- 기대·실제: 같은 지연은 25번째부터(24번째 598ms, 25번째부터 624ms).
- 근거: 문구나 코드를 맞출 것.

## ISSUE-004 (권고) 폭 360px에서 가로로 넘침
- 상태: 확인됨
- 관련 R: R5
- 위치: src/gallery/gallery.css:236-240 `.gallery-tools`
- 기대·실제: 넘침 없어야 하나 scrollWidth 384(400px 이상은 없음).
- 근거: 도구 줄이 줄바꿈하지 않음.

## ISSUE-005 (권고) HANDOFF가 병합 전에 병합됐다고 적음
- 상태: 철회
- 관련 R: -
- 위치: docs/HANDOFF.md:3
- 기대·실제: 대상 커밋 시점에는 병합 전.
- 근거: 병합 뒤에야 맞는 문장.

## ISSUE-006 (차단) 검색을 풀면 폴더 타일이 등장을 다시 재생
- 상태: 확인됨
- 관련 R: R7
- 위치: src/gallery/gallery.ts:357-359, src/gallery/render.ts `markEntrance`
- 기대·실제: 한 번 나타난 타일은 다시 나타나지 않아야 하나, 검색 화면에는 폴더 타일이 없어 검색을 풀면 새로 만들어져 재생(폴더 2 → 애니메이션 2).
- 근거: theme.spec.ts는 폴더 없이 카드만 시험.

## ISSUE-007 (권고) 320px 폭에서 가로 1px 넘침
- 상태: 확인됨
- 관련 R: R5
- 위치: src/gallery/gallery.css 머리글·도구 줄
- 기대·실제: 정하지 않은 폭. 320px → scrollWidth 321.
- 근거: 실행 결과.

## ISSUE-008 (권고) 이미 패널에 열린 폴더 위에서도 빛남
- 상태: 확인됨
- 관련 R: R11
- 위치: src/gallery/drag.ts `armSpring`, src/gallery/gallery.ts `spring`
- 기대·실제: 다시 열지 않는 폴더면 기다림 표시도 없어야 하나 650ms 빛나고 아무 일 없음.
- 근거: 빛남은 "곧 열린다"는 표시.

## ISSUE-009 (권고) DECISIONS에 "24번째부터"가 남음
- 상태: 확인됨
- 관련 R: R7
- 위치: docs/DECISIONS.md:140
- 기대·실제: "25번째부터 같은 지연"이어야 하나 "24번째부터 같음".
- 근거: DESIGN R7(ISSUE-003).
