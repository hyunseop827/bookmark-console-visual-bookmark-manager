# 022 FIXES

## ISSUE-001
- 수정: src/gallery/web-previews.ts:76 정규식을 `[23][0-9a-f]{3}:`(첫 묶음 네 자리)로. 시험 tests/unit/web-previews.test.ts에 `[20::1]`·`[2::1]`·`[3ff::1]`·`[1fff::1]`(내부)과 `[2000::]`(공개). DESIGN.md IPv6 줄에 네 자리 명시. 커밋 35ef292.

## ISSUE-002
- 수정: src/gallery/web-previews.ts:75 끝의 점을 모두 뗌(`/\.+$/`). 시험에 `localhost..`·`printer.local..`. DESIGN.md "끝의 점은 모두 떼고 본다". 커밋 35ef292.
