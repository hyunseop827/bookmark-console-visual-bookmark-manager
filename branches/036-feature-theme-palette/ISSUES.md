# 036 ISSUES

## ISSUE-001 (차단) Esc가 패널 안 포커스에서만 동작함

- 상태: 확인됨
- 관련 R: R1, R7
- 위치: `src/gallery/palette.ts`의 `startPalette` 안 `panel.addEventListener('keydown', …)`
- 기대·실제: 기대 — 패널이 열려 있으면 Esc로 닫히고 포커스가 버튼으로 가며, 폴더 패널은 닫히지 않는다. 실제 — 패널 빈 곳을 눌러 포커스가 body로 가면 Esc가 팔레트를 닫지 않고, 폴더 패널이 열려 있으면 폴더 패널이 닫히며 팔레트는 남는다.
- 근거: 경계 값 "ESC on body: palette hidden false folder visible false". R1은 조건 없이 "Esc를 누르면 닫히고".

## ISSUE-002 (차단) 높이가 낮은 좁은 창에서 패널 아래가 잘림

- 상태: 확인됨
- 관련 R: R7
- 위치: `src/gallery/gallery.css`의 `.palette { max-height: calc(100vh - 120px) }`, `palette.ts`의 `place()`(top = 버튼 bottom + 8)
- 기대·실제: 기대 — 좁은 창에서도 패널이 창 안에 있다. 실제 — 360·600px 폭에서는 버튼이 줄바꿈되어 top이 144px이라 120px보다 크고, 높이 약 620px 미만에서는 패널 bottom이 약 24px 창 밖으로 나가며, 끝까지 스크롤해도 마지막 배경 줄이 잘린다.
- 근거: 360×500(bottom 524), 360×600(619), 600×450(474) 측정. R7 시험은 높이 800만 확인.

## ISSUE-003 (차단) 요청에 없는 보이는 동작이 설계와 이유에 없음

- 상태: 확인됨
- 관련 R: R1
- 위치: `branches/036-feature-theme-palette/DESIGN.md` 설계와 이유, `palette.ts`의 테마·배경 click 처리와 focus 처리
- 기대·실제: 기대 — 쓰는 쪽에 보이는 동작은 설계와 이유에 적힌다. 실제 — 항목을 고른 뒤에도 패널이 열린 채 남는 것, Tab으로 패널을 떠나도 패널이 열린 채 남는 것이 요청에도 DESIGN에도 없다.
- 근거: 경계 값 "after theme click hidden = false", "after tabbing out … hidden false".

## ISSUE-004 (권고) HANDOFF의 낡은 표현

- 상태: 확인됨
- 관련 R: 없음
- 위치: `docs/HANDOFF.md`의 "배경(034)" 줄
- 기대·실제: "테마용 배경은 `group: 'theme'` 항목을 더하면 메뉴에 `테마` 묶음으로 나옴"이라고 메뉴로 적혀 있으나, 036부터는 팔레트의 묶음이다.
- 근거: 036에서 배경 메뉴가 팔레트로 바뀜.
