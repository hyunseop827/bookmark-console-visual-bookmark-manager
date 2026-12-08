# 061 ISSUE

## ISSUE-001 (차단) 바 아래 공간이 작으면 폴더 창이 화면 아래로 넘침
- 상태: 확인됨
- 관련 R: R2
- 위치: `src/gallery/gallery.css:2193`·`2195`(`.folder-window`의 `min-height: min(280px, calc(100vh - 16px))`·`max-height`), `src/gallery/folder-window.ts:30-34`
- 기대·실제: 처음 자리·맞추기·크게가 모두 바 아래에서 계산되어 창 전체가 화면 안. 1280x340 83/363(크게도), 700x380 133/413, 700x400 133/413, 700x200 133/317, 700x140 132/256으로 아래가 넘침. 고정 창이라 크기 조절 모서리와 아래 줄에 닿을 수 없음.
- 근거: `clampRect`는 높이를 바 아래 남는 높이로 줄이는데 CSS가 화면 전체 높이 기준으로 다시 280으로 늘림. 바 아래끝 + 296 미만(721px 이상 371px, 720px 이하 421px)에서 생김. main은 296px 미만에서만(main 코드로 계산, 실행 안 함).

## ISSUE-002 (차단) 창 31개 이상일 때의 쌓임 순서가 설계에 없음
- 상태: 확인됨
- 관련 R: R2
- 위치: `src/gallery/folder-windows.ts:79-92`(`windowLevel`), `:103`
- 기대·실제: 요청에 없는 보이는 동작은 DESIGN.md "설계와 이유"에 있어야 함. "설계와 이유"에는 바 z 40만 있고, 앞 30개 창만 자기 층이고 그 뒤 창은 z 10을 함께 써 그들 사이 순서가 페이지 요소 순서인 것은 IMPLEMENTATION·DECISIONS에만 있음.
- 근거: 창 31·32·36개 z 최소 10·최대 39, 단위 시험 `windowLevel`도 같음.

## ISSUE-003 (차단) 직접 고른 썸네일을 바꿀 때도 폴더 종이와 독을 새로 그리는 것이 설계에 없음
- 상태: 확인됨
- 관련 R: R6
- 위치: `src/gallery/gallery.ts:1352-1359`(`refreshThumbnails`, `onThumbnailsChanged`로 직접 고르기·다른 PC 변경·페이지 화면 캡처에서 불림)
- 기대·실제: "설계와 이유"는 미리보기를 켜고 끌 때만 적음. 폴더 창 안 북마크에 이미지 주소를 넣으면 바깥 폴더 타일 종이에 바로 붙음(이미지 0 → 1, `https://img.example/good.png`).
- 근거: main의 `refreshThumbnails`는 `.card`만 다시 만들고 독을 새로 그리지 않음(`git show main:`).

## ISSUE-004 (차단) 바 아래 공간이 17px 이하이거나 바가 화면보다 높으면 창이 2px로 줄고 자기 크기를 잃음
- 상태: 확인됨
- 관련 R: R2
- 위치: `src/gallery/folder-window.ts:239-249`(ResizeObserver의 `apply(rect)`, `normal = applied`, `save()`), `src/gallery/gallery.css:2195`·`2197`(최소·최대 높이 0px)·`:2202`(테두리 1px, border-box로 2px), `src/gallery/folder-window.ts:34`(`clampRect`의 `y`), `DESIGN.md:52`
- 기대·실제: 작은 화면에서는 작게 보이고 자기 크기는 큰 화면을 위해 남아야 하며(052) 위끝은 바 아래(R2). 700x142·700x140에서 창 높이 2px(제목 줄·모서리 안 보임), 1280x800으로 돌아오면 높이 600 → 280·위끝 118 → 133, localStorage에 높이 1(또는 0)이 저장되어 전 자기 크기를 덮어씀. 400x120에서 위끝 112 < 바 125.
- 근거: 바 아래 공간 − 16이 0·1이면 `applied.height`는 0·1인데 테두리 때문에 `offsetHeight`는 2라, ResizeObserver가 모서리로 바꾼 크기로 보고 저장함. 문턱은 화면 높이 ≤ 바 아래끝 + 17(700폭 142 이하 측정). main은 700x142에서 공간 126이라 생기지 않음(main 코드로 계산, 실행 안 함).

## ISSUE-005 (차단) IMPLEMENTATION.md 변경 표의 줄 번호가 실제와 다름
- 상태: 확인됨
- 관련 R: R4(기록 문서)
- 위치: `IMPLEMENTATION.md:19`의 `tests/e2e/top-bar.spec.ts` 줄
- 기대·실제: "만든 이 줄·Tab 순서·새 탭·영어·320px(`:202`)"인데 5413f79에서 그 시험은 `:224`, `:202`는 창 시험 안의 줄.
- 근거: 5413f79가 창 시험에 22줄을 더하고 같은 표 줄을 고쳤지만 `:202`를 그대로 둠.

## ISSUE-006 (권고) IMPLEMENTATION.md 변경 표의 `fit()` 줄 번호가 한 줄 밀림
- 상태: 확인됨
- 관련 R: R4(기록 문서)
- 위치: `IMPLEMENTATION.md:9`의 `src/gallery/folder-window.ts` 줄 "`fit()`을 밖으로(`:115`, `:260`)"
- 기대·실제: `fit(): void;`는 bb84b50 기준 `:116`, `:115`는 그 위 설명 주석의 끝.
- 근거: bb84b50이 `:34`에 주석 한 줄을 더해 밀렸는데 ISSUE-005 수정 때 `:255`→`:260`만 고침.
