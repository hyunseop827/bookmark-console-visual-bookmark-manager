# 011 태그 25자 상한과 말풍선 안내, 넘친 태그 정리 — 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/storage/metadata-store.ts` | 수정 | `MAX_TAG_LENGTH` 25·`MAX_TAGS` 10, `cleanTag`·`isTooLong`·`uniqueTags`, `normalizeTags`는 25자 초과를 지우고 앞 10개만, `applySnapshot`이 규칙 밖 태그를 정리해 저장 대기에 넣음(저장 예약은 처음 불러올 때·정리했을 때만) | R5 |
| `src/gallery/tags.ts` | 수정 | 친 그대로의 낱말 `tagWords`, 낱말의 태그 `tagOfWord`, `splitTypedTags`가 낱말을 돌려줌, `parseTagInput`이 이것들을 씀 | R1, R2 |
| `src/gallery/tag-editor.ts` | 수정 | `addWords`(25자 넘는 낱말은 입력란에 남김, 10개 넘친 것은 지움), 말풍선 `.card-tags-bubble`(카드 자식, 폼 높이 위, 칩이 바뀌면 다시 놓음, `role="status"`, 3초)과 상자 `--warning`, 옛 안내 줄 삭제, 접근성 안내에 25자 | R1~R4 |
| `src/gallery/gallery.css` | 수정 | `--warning` 색, 말풍선·꼬리, 상자 붉은 테두리·흔들림, 움직임 줄이기 때 흔들림 없음, 옛 안내 줄 스타일 삭제 | R4 |
| `tests/unit/metadata-store.test.ts` | 수정 | 25자 초과 삭제·10개 시험, 옛 데이터 열기·다른 PC 저장 받기 정리 시험, 정리할 것 없는 받기가 저장을 미루지 않음 시험, 한도 시험 데이터를 새 규칙 안으로 | R5 |
| `tests/unit/tags.test.ts` | 수정 | 25자·10개, `splitTypedTags` 낱말, `tagWords`·`tagOfWord` 시험 | R1, R2 |
| `tests/e2e/tags.spec.ts` | 수정 | 10개 상한(입력란 비움·말풍선), 25자 상한(남김·고치기·붙여넣기·닫을 때 버림), 말풍선 위치(경고를 새로 띄우지 않고 상자가 커지고 줄 때 포함), 옛 데이터 정리 시험. 공간 경고·긴 칩 시험 데이터를 25자 안으로 | R1~R6 |
| `docs/DECISIONS.md` | 수정 | 011 상한·말풍선·정리 줄, 007 줄에 바뀜 표시 | — |

## 설계와 달라진 점

없음.
