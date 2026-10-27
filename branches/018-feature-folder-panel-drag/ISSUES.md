# 018 ISSUES

## ISSUE-001 (차단) 끄는 폴더 자신·하위 폴더 안의 타일 앞·뒤에 놓기를 받음

- 상태: 확인됨
- 관련 R: R3, R2, R9
- 위치: `src/gallery/gallery.ts` dropPlacement(234~242줄 부근), dropTile
- 기대: 끄는 폴더 자신이나 그 안의 폴더(열린 패널 폴더가 끄는 폴더이거나 그 하위)에 있는 타일의 앞·뒤와 틈에는 놓을 수 없다. DESIGN의 넣기 제한과 같다.
- 실제: 앞·뒤·틈 대상에는 `isInside` 검사가 없어 놓을 자리 표시가 뜨고, 놓으면 상태 줄에 크롬 영문 오류 `옮기지 못했습니다: Can't move a folder to itself or its descendant.`가 나온다(경계 E1, E2).
- 근거: 패널 ↔ 바깥 끌기로 새로 생긴, 쓰는 쪽에 보이는 동작인데 DESIGN의 설계와 이유에 없다. 앞·뒤 대상일 때 `isInside(node.parentId, id)` 검사로 막을 수 있다.

## ISSUE-002 (권고) 검색란의 Esc가 패널도 닫음

- 상태: 확인됨
- 관련 R: R8
- 위치: `src/gallery/gallery.ts` closePanelOnEscape
- 기대: 검색란의 Esc는 검색만 비우는 편이 자연스럽다(설계가 정하지 않음).
- 실제: 검색어가 비워지면서 패널도 함께 닫힌다(경계 E4).
- 근거: 설계 문구와 어긋나지는 않는다. 편집기·창처럼 예외로 둘지는 판단 사항이다.

## ISSUE-003 (권고) 정렬 선택(select)의 Esc도 패널을 닫지 않는 점이 설계에 없음

- 상태: 확인됨
- 관련 R: R8
- 위치: `src/gallery/gallery.ts:368` closePanelOnEscape, `DESIGN.md` R8·"옆 패널"
- 기대: DESIGN.md R8과 "옆 패널"은 "검색란 등 입력란"이라고만 적는다.
- 실제: 구현은 `select`(정렬 선택)도 넘기므로 정렬 선택에 초점이 있을 때 Esc로 패널이 닫히지 않는다(경계 E6).
- 근거: "입력란 등"에 select가 들어간다고 볼 수 있어 차단은 아니다. 설계에 select를 적으면 더 분명하다.
