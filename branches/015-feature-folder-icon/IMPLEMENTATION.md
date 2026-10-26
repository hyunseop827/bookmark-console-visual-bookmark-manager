# 015 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/folder-icon.ts` | 생성 | 이름 앞 이모지 해석(`splitFolderIcon`), 아이콘 붙이기·바꾸기(`joinFolderIcon`, `withFolderIcon`), 보일 이름(`folderName`, `folderLabel`), 분류별 목록(`ICON_CATEGORIES` 8개 166개, `ICON_CHOICES`), 직접 입력 검사(`typedIcon`) | R1, R2, R5, R7, R8, R11 |
| `src/gallery/icon-picker.ts` | 생성 | 타일 위 아이콘 판: 분류 탭(대표 이모지만), 분류별 격자, "없음"과 직접 입력 칸, 경고 문구, 시작 위치, 고르면 저장·닫기, Esc·밖 누름 닫기, 탭·격자 키보드 이동, 타일 잠금 | R4, R5, R6, R11 |
| `src/gallery/inline-edit.ts` | 수정 | `lockCard`가 편집 요소 안의 누름은 막지 않음(판의 탭·칸·입력 칸) | R4, R11 |
| `src/gallery/render.ts` | 수정 | 폴더 타일 아이콘·이름을 이름에서 나눠 보임, 아이콘 버튼 추가, `setFolderCardTitle`로 타일 고치기 | R1, R3, R5, R9 |
| `src/gallery/gallery.ts` | 수정 | 편집 종류 `icon` 추가(버튼, 판 열기, 저장, 실패 문구), 이름 바꾸기 입력란에 이름만, 경로·지우기 문구에 아이콘+이름, 저장한 이름을 메모리의 폴더 정보에도 반영 | R2, R4, R5, R6, R8, R12 |
| `src/gallery/gallery.css` | 수정 | 아이콘 버튼 자리(`🗑`를 한 칸 왼쪽으로), 판·탭·칸·"없음"·입력 칸·경고 모양 | R3, R4, R11 |
| `tests/unit/folder-icon.test.ts` | 생성 | 이름 해석·붙이기·보일 이름, 분류와 목록 규칙, 직접 입력 검사 | R1, R2, R7, R8, R11 |
| `tests/e2e/folder-icon.spec.ts` | 생성 | 아이콘 표시, 경로·지우기 문구, 다른 곳 변경, 이름 바꾸기와 고른 직후 이름 바꾸기, 분류별로 바꾸기·없애기, 직접 입력, 키보드·닫기, 폴더 창 안 | R1~R6, R8, R9, R11, R12 |
| `docs/DECISIONS.md` | 수정 | 폴더 아이콘(015) 규칙 | — |
| `docs/HANDOFF.md` | 수정 | 015 이후 상태, 시험 수, 다음 할 일 | — |

## 설계와 달라진 점

- 더한 요청을 구현하다가 시험에서, 아이콘을 고른 직후(다시 그리기 전) 판이나 이름 바꾸기를 다시 열면 옛 이름에서 시작하는 문제를 찾았다. 저장한 이름을 메모리의 폴더 정보에도 반영하도록 고치고 R12와 시험을 더했다.
