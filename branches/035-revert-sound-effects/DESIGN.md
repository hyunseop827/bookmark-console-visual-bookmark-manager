# 035 효과음 지우기 — 설계

## 요청

> 1. 효과음은 아예 지웁니다. 너무 이상합니다.

> ㅇ모든 작ㅇ업은 알아서 처리합니다. 디자인 시안은 이후 만들어지면 내부에 넣어두고 해당 부ㅜㅂㄴ 제외 나머지는 작업 후 병합 후 메인에 올립니다.

## 목표

033에서 넣은 효과음을 버튼·소리·설정까지 모두 뺀다. 033과 함께 들어온 다른 변경(개인정보처리방침의 화면 설정 줄)과 034의 배경은 그대로 둔다.

## 완료 조건

- R1: 머리글에 `효과음` 버튼(`#sound`)이 없고, 갤러리 코드에 효과음 코드(`sound.ts`, `SoundPlayer`, 소리 내는 곳)가 없다.
- R2: 키보드 이동·카테고리 누르기·타일 열기·패널 닫기는 033 이전처럼 동작한다(032 키보드 내비게이션 그대로). 어떤 동작에도 Web Audio를 만들지 않는다.
- R3: 문서(`docs/HANDOFF.md`·`DECISIONS.md`·`STORE.md`·`PRIVACY.md`, `.workflow/PROJECT_CONTEXT.md`)가 효과음이 없다고 맞게 적는다. 개인정보처리방침의 저장 항목에서 효과음을 뺀다.
- R4: `npm run check`가 통과한다.

## 설계와 이유

- 033 커밋(`392bbea`)의 `src`·`tests` 변경을 거꾸로 적용해 뺐다. 034가 같은 import 자리에 배경 import를 더해 충돌이 났고, 배경 import는 남기고 효과음 import만 지웠다. 그 결과 `gallery.ts`·`index.html`·`gallery.css`는 033 직전(`88af2a8`)과 비교해 034의 배경 변경만 다르다.
- 033의 문서 기록(`DECISIONS.md`의 "효과음 (033)")은 지우지 않고 "035에서 뺌" 표시와 사유를 단다. 왜 뺐는지 남겨, 나중에 다시 넣자는 논의가 나와도 이유를 알 수 있게 하려는 것이다.
- 033을 써 본 브라우저에는 `localStorage`의 `gallery.sound` 값이 남을 수 있다. 읽는 코드가 없어 아무 영향이 없고, 033은 출시 전 개발 중에만 있었으므로 지우는 코드를 따로 넣지 않는다.
- 유형은 `revert`이다(033 기능 되돌리기). `branches/`의 033 기록은 그대로 둔다.

## 영향 범위

- 삭제: `src/gallery/sound.ts`, `tests/unit/sound.test.ts`, `tests/e2e/sound.spec.ts`
- 수정: `src/gallery/gallery.ts`, `src/gallery/index.html`, `src/gallery/gallery.css`, `docs/HANDOFF.md`, `docs/DECISIONS.md`, `docs/STORE.md`, `docs/PRIVACY.md`, `.workflow/PROJECT_CONTEXT.md`

## R별 검증 방법

- R1: `grep -rn "sound\|Sound\|효과음" src tests` → 결과 없음. `git diff 88af2a8 -- src/gallery/gallery.ts src/gallery/index.html src/gallery/gallery.css` → 배경(034) 변경만 남음.
- R2: 브라우저 — `tests/e2e/keyboard.spec.ts`(032) 전체 통과. 단위·브라우저 전체 시험.
- R3: 문서 확인 — `grep -n "효과음\|sound" docs/*.md .workflow/PROJECT_CONTEXT.md`.
- R4: `npm run check`.
