# 061 FIXES

## ISSUE-001
- 수정: `.folder-window`의 `min-height`·`max-height`를 바 아래 남는 높이(`100vh - var(--bar-height) - 16px`)로 잼(`src/gallery/gallery.css`). `clampRect`가 정한 높이를 CSS가 다시 늘리지 않아, 바 아래가 296px보다 낮아도 창 전체(모서리·아래 줄)가 화면 안. 시험: `tests/e2e/top-bar.spec.ts` 창 시험 끝에 1280x340·700x400·700x200에서 크게·보통 모두 위끝 ≥ 바 아래끝, 아래끝 ≤ 화면 높이(옛 CSS로는 실패함을 확인). DESIGN 설계, IMPLEMENTATION 변경 표, DECISIONS 061을 맞춤.
- 커밋: 5413f79

## ISSUE-002
- 수정: DESIGN "설계와 이유"의 폴더 창 항목에 앞 30개 창만 자기 층(10~39), 그 뒤 창은 10을 함께 쓰고 그 사이는 페이지 순서라는 것과 이유를 더함. 바가 높아질 때 창을 다시 놓는 것, `scroll-margin-top`도 같이 더함.
- 커밋: 5413f79

## ISSUE-003
- 수정: DESIGN "설계와 이유"의 미리보기 항목에 `refreshThumbnails` 하나로 다시 그리므로 직접 고른 썸네일이 바뀔 때(고르기, 다른 PC, 페이지 화면)도 폴더 종이와 독이 바로 바뀐다는 것을 더함. 늦게 받은 그림이 종이·독에 붙는 것, 알림 글 이름 바꿈도 같이 더함. DECISIONS 061에도 한 줄.
- 커밋: 5413f79

## ISSUE-004
- 수정: 창 틀의 ResizeObserver는 그려진 크기가 준 크기와 달라도 창의 `style` 폭·높이가 준 값 그대로면(CSS 최소·최대, 바 아래가 거의 없을 때의 테두리) 모서리로 바꾼 것으로 보지 않음(모서리로 바꾸면 크롬이 `style`을 바꿈). `clampRect`는 위끝을 바 아래로 먼저 지켜 화면이 바보다 낮아도 위끝 ≥ 바 아래끝(`src/gallery/folder-window.ts`). 시험: `tests/e2e/top-bar.spec.ts` 창 시험이 700x142·700x140을 거쳐 1280x800으로 돌아와 자기 크기·자리 그대로인지 봄(옛 코드로는 실패함을 확인), `tests/unit/folder-window.test.ts`에 바보다 낮은 화면. 같은 시험의 320px 설정 패널 측정은 패널이 다시 놓이길 기다리게 함(10번 반복 중 1번 실패하던 것). DESIGN 설계, IMPLEMENTATION 변경 표, DECISIONS 061을 맞춤. DESIGN R1·DECISIONS의 머리글 나열은 1차 뒤에 뺐던 "동기화·개수"를 되돌림(바 안에 있음).
- 커밋: bb84b50

## ISSUE-005
- 수정: IMPLEMENTATION 변경 표의 줄 번호를 지금 파일에 맞춤(`top-bar.spec.ts` `:239`, `folder-window.ts` `:35`·`:250`·`:260`).
- 커밋: bb84b50

## ISSUE-006
- 수정: IMPLEMENTATION 변경 표의 `folder-window.ts` 줄 번호를 `:116`으로 고침(기록 폴더 안 문서만). 고친 문서를 다시 읽어 `sed -n 116p src/gallery/folder-window.ts`가 `fit(): void;`임을 확인.
