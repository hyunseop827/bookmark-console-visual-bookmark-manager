# 015 구현

## 변경 표

| 경로 | 생성·수정·삭제 | 내용 | R |
| --- | --- | --- | --- |
| `src/gallery/folder-icon.ts` | 생성 | 이름 앞 이모지 해석(`splitFolderIcon`), 아이콘 붙이기·바꾸기(`joinFolderIcon`, `withFolderIcon`), 보일 이름(`folderName`, `folderLabel`), 판의 이모지 27개(`ICON_CHOICES`) | R1, R2, R5, R7, R8 |
| `src/gallery/icon-picker.ts` | 생성 | 타일 위 아이콘 판: 28칸, 눌린 칸 표시, 고르면 저장·닫기, Esc·밖 누름 닫기, 방향키·Home·End 이동, 타일 잠금 | R4, R5, R6 |
| `src/gallery/render.ts` | 수정 | 폴더 타일 아이콘·이름을 이름에서 나눠 보임, 아이콘 버튼 추가, `setFolderCardTitle`로 타일 고치기 | R1, R3, R5, R9 |
| `src/gallery/gallery.ts` | 수정 | 편집 종류 `icon` 추가(버튼, 판 열기, 저장, 실패 문구), 이름 바꾸기 입력란에 이름만, 경로·지우기 문구에 아이콘+이름 | R2, R4, R5, R6, R8 |
| `src/gallery/gallery.css` | 수정 | 아이콘 버튼 자리(`🗑`를 한 칸 왼쪽으로), 판·칸 모양 | R3, R4 |
| `tests/unit/folder-icon.test.ts` | 생성 | 이름 해석·붙이기·보일 이름·판 이모지 규칙 | R1, R2, R7, R8 |
| `tests/e2e/folder-icon.spec.ts` | 생성 | 아이콘 표시, 경로·지우기 문구, 다른 곳 변경, 이름 바꾸기, 판으로 바꾸기·없애기, 키보드·닫기, 폴더 창 안 | R1~R6, R8, R9 |
| `docs/DECISIONS.md` | 수정 | 폴더 아이콘(015) 규칙 | — |
| `docs/HANDOFF.md` | 수정 | 015 이후 상태, 시험 수, 다음 할 일 | — |

## 설계와 달라진 점

없음.
