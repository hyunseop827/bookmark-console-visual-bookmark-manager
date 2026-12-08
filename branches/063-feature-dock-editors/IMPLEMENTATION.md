# 063 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/storage/thumbnail-store.ts` | 수정 | `th.<키>` 값이 문자열(이미지 주소) 또는 객체 `{t?, c?}`. `MAX_THUMBNAIL_TEXT`(`:77`), `normalizeThumbnailText`(`:90`, 글자 단위 12자, 빈칸이 아닌 제어 문자를 지운 뒤 빈칸을 묶음), `normalizeLook`(`:106`), `storedLook`(`:118`, 모르는 꼴은 없는 것으로), `getLook`(`:176`), `setLook`(`:195`). 두 꼴 모두 같은 상한 검사로 씀 | R4, R6 |
| `src/gallery/render.ts` | 수정 | `setCustomLook` 훅(`:38`). `thumbnailSources`(`:59`)는 글자·색이 있으면 사진만 씀. `emWidth`(`:128`)로 글 폭을 재고 `drawArt`(`:154`)가 `span.card-text-art`·`--hue`·`data-look`을 그림. `previewLook`(`:184`). `signatureOf`가 `lookOf`(`:456`)를 포함 | R3~R6 |
| `src/gallery/inline-edit.ts` | 수정 | `returnFocus`(`:28`)가 요소나 찾는 함수를 받음. `lockCard`(`:47`)의 `apart`는 타일 내용을 숨기지 않음 | R1, R2 |
| `src/gallery/tag-editor.ts` | 수정 | `startTagEdit(host, card, …)`(`:47`). 독에서는 제목·`완료`, 칸 아래 말풍선과 스크롤(`placeBubble`, `:123`), 포커스가 편집기 밖이면 끝냄(`:384`) | R1, R2, R8 |
| `src/gallery/thumbnail-editor.ts` | 다시 씀 | `startThumbnailEditor(host, card, …)`(`:85`). 제목·`닫기`, 탭 셋(`show`, `:284`), 자동(미리보기 켜기, 자동으로), 이미지(주소, 사진, 캡처 안내 `captureMenuName` `:76`), 글자·색(12자, 9색, 적용). 독 그림과 작은 그림에 미리 보기. 포커스가 밖이면 닫음(`:475`) | R3, R7, R8 |
| `src/gallery/dock.ts` | 수정 | 편집 시작·끝(`startEdit` `:465`), 미리 보기(`setPreview`), 고른 대상이 바뀌면 편집을 끝냄. 창이 좁아지면 끝냄(`:424`). 편집 중 독의 단추 아닌 곳을 눌러도 포커스 유지(`:433`) | R1, R8 |
| `src/gallery/index.html` | 수정 | `#dock-editor`(`:130`) | R1 |
| `src/gallery/gallery.ts` | 수정 | `setCustomLook` 연결, `requestPlaylistThumbnails`(`:435`, 글자·색이면 묻지 않음), `wantsPreview`(`:1408`), `refreshThumbnails`(`:1477`, 편집 중 타일은 그림만 바꿈, 빠진 미리보기 다시 요청), `onThumbnailsChanged`(`:1518`), `editFromButton`(`:1553`), `floatingPanel`(`:1568`, 타일 곁에 놓고 화면 안에 둠), `openEditor`(`:1609`, 독·뜬 판 고르기와 포커스 돌리기), `showTagsNow`(`:1813`) | R1~R3, R6~R8 |
| `src/gallery/gallery.css` | 수정 | `.dock-editor`(`:1435`)와 독 태그 편집기, `.editor-float`(`:1546`), 편집기 탭·칸·색, `.thumb--text`(`:1931`)와 독에서 높이 상한(`:1953`), `.card--editing-apart`(`:2190`), 낮은 창의 작은 미리 보기(`:2373`), 다크 테마 글자 바탕(`:2848`) | R1~R5, R7 |
| `src/gallery/messages.ts` | 수정 | `thumb.*` 새 글(탭, 자동 설명, 캡처, 글자, 색, 경고), `tags.done`, `thumb.quota`·`thumb.auto`(영어) 바꿈. 한국어·영어 | R9 |
| `tests/unit/thumbnail-store.test.ts` | 수정 | 객체 값, 정리, 이전 꼴·모르는 값 무시, 상한 | R4, R6 |
| `tests/e2e/dock-editors.spec.ts` | 생성 | 독 태그(`:62`), 낮은 독(`:206`), 독 썸네일(`:236`), 독이 바뀔 때(`:396`), 보기마다 들어가기(`:530`), 우선순위(`:610`), 좁은 창(`:749`), 뜬 판 스크롤과 Tab(`:827`), 영어(`:890`) | R1~R9 |
| `tests/e2e/custom-thumbnails.spec.ts` | 수정 | 새 편집기(탭, 닫기)에 맞춤 | R3, R7 |
| `docs/DECISIONS.md`, `docs/HANDOFF.md`, `docs/PRIVACY.md` | 수정 | 063 절, 현재 상태와 시험 수(단위 359, 브라우저 234), 글자·색 동기화 | R10 |
| `docs/STORE.md` | 수정 | 스토어 설명의 썸네일 지정 방법과 `storage` 권한 설명에 글자·색(ISSUE-004) | R10 |
| `.workflow/PROJECT_CONTEXT.md` | 수정 | 상태 줄 | R10 |

## 설계와 달라진 점

- 좁은 창의 뜬 판은 타일 위가 아니라 타일 곁(아래, 안 되면 위)에 둔다. 타일이 가려지지 않고, 스크롤해도 화면 안에 남게 했다(R7을 고침).
- 미리 보기를 독 그림만이 아니라 편집기의 작은 그림에도 그린다. 독이 없을 때와, 창 높이 720px 이하에서 독 그림이 너무 작아질 때 쓴다.
- 독에서는 태그 말풍선을 칸 아래에 둔다. 위에 두면 제목과 `완료`를 가렸다.
- 다크 테마에서 글자가 있는 색 바탕은 더 어둡게 해 대비를 4.5:1 이상으로 했다(R4에 더함).
- 독 옆에 숨은 타일 단추로 열었으면 포커스는 타일로 돌아간다(R2에 더함).
- 포커스가 Tab으로 페이지 밖에 나가도 편집이 끝난다. 다른 창이나 파일 고르기처럼 포커스가 편집기에 남은 채면 끝나지 않는다.
- 글자·색을 지우면 자동 그림(웹 미리보기, 재생목록 썸네일)을 다시 요청한다. 이미지 주소나 사진을 지울 때도 같다.
- 위 결정과 탭·포커스·경고·글 정리 같은 세부 동작은 DESIGN "설계와 이유"에 더했다.
