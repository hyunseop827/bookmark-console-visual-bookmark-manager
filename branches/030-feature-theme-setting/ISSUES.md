# 030 ISSUES

## ISSUE-001 (차단) 저장소를 쓸 수 없을 때 고른 테마가 시스템 변화에 풀림
- 상태: 확인됨
- 관련 R: R3, R2
- 위치: src/gallery/theme.ts `applyTheme`, `startTheme` change 처리기, `saveTheme` catch
- 기대·실제: 라이트를 고른 뒤 시스템이 다크로 바뀌어도 라이트여야 하나 `data-theme=dark`, 메뉴 `light`.
- 근거: 경계 값 a~c, 대조군 d.

## ISSUE-002 (권고) 다른 탭의 `localStorage.clear()` 뒤 메뉴와 테마가 어긋남
- 상태: 확인됨
- 관련 R: R3
- 위치: src/gallery/theme.ts `startTheme` storage 처리기(`event.key === THEME_KEY`만)
- 기대·실제: 메뉴와 테마가 같아야 하나 메뉴 system, data-theme dark.
- 근거: clear()는 key가 null.

## ISSUE-003 (권고) 잘못 저장된 값의 기본값이 설계와 이유에 없음
- 상태: 확인됨
- 관련 R: R1
- 위치: src/gallery/theme.ts `readTheme`
- 기대·실제: `"Dark"`·`""`이면 `system`으로 보는 동작이 설계에 없음.
- 근거: 경계 값 2·3·9.

## ISSUE-004 (권고) 시험 이름이 바뀐 동작과 맞지 않음
- 상태: 확인됨
- 관련 R: -
- 위치: tests/e2e/theme.spec.ts:15
- 기대·실제: "no setting of its own"이 남음.
- 근거: 이제 설정이 있음.

## ISSUE-005 (차단) 쓰기만 실패하면 고른 테마가 시스템 변화에 풀림
- 상태: 수정됨
- 관련 R: R3, R2
- 위치: src/gallery/theme.ts `readTheme`(getItem 성공 시 `data-theme-choice`를 보지 않음), `saveTheme` catch
- 기대·실제: 다크를 고른 뒤 시스템이 바뀌어도 다크여야 하나 메뉴 dark, 화면 light.
- 근거: E3(setItem만 QuotaExceededError).
