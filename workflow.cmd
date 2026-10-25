@echo off
setlocal DisableDelayedExpansion
rem Workflow Studio: this ZIP is for macOS.
if not exist "%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" goto english
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -NonInteractive -EncodedCommand VwByAGkAdABlAC0ASABvAHMAdAAgACcAdMcgAFoASQBQAEDHIABtAGEAYwBPAFMAqcaFx8iy5LIuACAA+cbQxRzBIABXAGkAbgBkAG8AdwBzAHy5IADorHy3IADkstzCIAAbvDzHOMGUxi4AJwAKAGUAeABpAHQAIAAwAAoA
if errorlevel 1 goto english
exit /b 1
:english
>&2 echo This ZIP is for macOS. On the website, choose Windows and download the ZIP again.
exit /b 1
