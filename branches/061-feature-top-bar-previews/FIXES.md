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
