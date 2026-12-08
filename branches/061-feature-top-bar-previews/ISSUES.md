# 061 ISSUE

## ISSUE-001 (차단) 바 아래 공간이 작으면 폴더 창이 화면 아래로 넘침
- 상태: 수정됨
- 관련 R: R2
- 위치: `src/gallery/gallery.css:2193`·`2195`(`.folder-window`의 `min-height: min(280px, calc(100vh - 16px))`·`max-height`), `src/gallery/folder-window.ts:30-34`
- 기대·실제: 처음 자리·맞추기·크게가 모두 바 아래에서 계산되어 창 전체가 화면 안. 1280x340 83/363(크게도), 700x380 133/413, 700x400 133/413, 700x200 133/317, 700x140 132/256으로 아래가 넘침. 고정 창이라 크기 조절 모서리와 아래 줄에 닿을 수 없음.
- 근거: `clampRect`는 높이를 바 아래 남는 높이로 줄이는데 CSS가 화면 전체 높이 기준으로 다시 280으로 늘림. 바 아래끝 + 296 미만(721px 이상 371px, 720px 이하 421px)에서 생김. main은 296px 미만에서만(main 코드로 계산, 실행 안 함).

## ISSUE-002 (차단) 창 31개 이상일 때의 쌓임 순서가 설계에 없음
- 상태: 수정됨
- 관련 R: R2
- 위치: `src/gallery/folder-windows.ts:79-92`(`windowLevel`), `:103`
- 기대·실제: 요청에 없는 보이는 동작은 DESIGN.md "설계와 이유"에 있어야 함. "설계와 이유"에는 바 z 40만 있고, 앞 30개 창만 자기 층이고 그 뒤 창은 z 10을 함께 써 그들 사이 순서가 페이지 요소 순서인 것은 IMPLEMENTATION·DECISIONS에만 있음.
- 근거: 창 31·32·36개 z 최소 10·최대 39, 단위 시험 `windowLevel`도 같음.

## ISSUE-003 (차단) 직접 고른 썸네일을 바꿀 때도 폴더 종이와 독을 새로 그리는 것이 설계에 없음
- 상태: 수정됨
- 관련 R: R6
- 위치: `src/gallery/gallery.ts:1352-1359`(`refreshThumbnails`, `onThumbnailsChanged`로 직접 고르기·다른 PC 변경·페이지 화면 캡처에서 불림)
- 기대·실제: "설계와 이유"는 미리보기를 켜고 끌 때만 적음. 폴더 창 안 북마크에 이미지 주소를 넣으면 바깥 폴더 타일 종이에 바로 붙음(이미지 0 → 1, `https://img.example/good.png`).
- 근거: main의 `refreshThumbnails`는 `.card`만 다시 만들고 독을 새로 그리지 않음(`git show main:`).
