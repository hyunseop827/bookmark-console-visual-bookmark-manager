# 064 ISSUE

## ISSUE-001 (차단) 한 저장소의 옮기기가 실패해도 기록이 바뀌어 다시 하지 않음

- 상태: 수정됨
- 관련 R: R5, R9
- 위치: `src/gallery/gallery.ts:442`(옮기기), `:2756`(`folderColors.onChange`·`folderLooks.onChange`가 `rememberColoredFolders()`를 부름)
- 기대·실제: DESIGN "저장"과 DECISIONS 064는 한쪽이라도 옮기지 못하면 이 PC 기록(`folderColorIds`)을 바꾸지 않아 다음 불러오기에서 다시 한다고 했다. 실제로는 옮긴 쪽 저장소의 onChange가 `allSettled`보다 먼저 기록을 새 열쇠로 바꿔, 다시 열어도 옮기지 않는다. 실패한 쪽 값(글자·이미지 주소 또는 색)은 옛 열쇠에 남고 폴더는 그것을 잃는다.
- 근거: 리뷰 A 1차의 경계 B1. 갤러리의 `chrome.storage.sync.set`을 `fl.*`(또는 `fc`)에서만 실패하게 하고 음악을 Music으로 바꾼 뒤 다시 열면, 기록은 새 열쇠, `fl.<옛 열쇠>`가 남고 타일에 글자가 없다(`fc`일 때는 색이 없다).
