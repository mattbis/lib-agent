@echo off
setlocal DisableDelayedExpansion
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0fix_codex_access.ps1" %*
exit /b %errorlevel%
