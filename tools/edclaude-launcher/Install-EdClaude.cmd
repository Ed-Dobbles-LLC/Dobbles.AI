@echo off
rem Installs the edclaude:// link handler for the current Windows user (no admin needed).
rem Copies launch.ps1 to %LOCALAPPDATA%\EdClaude and registers the protocol under HKCU.
setlocal
set "DEST=%LOCALAPPDATA%\EdClaude"
if not exist "%DEST%" mkdir "%DEST%"
copy /Y "%~dp0launch.ps1" "%DEST%\launch.ps1" >nul || (echo Could not copy launch.ps1 & pause & exit /b 1)
powershell -NoProfile -Command "Unblock-File -Path '%DEST%\launch.ps1'" >nul 2>&1

reg add "HKCU\Software\Classes\edclaude" /ve /d "URL:Ed Claude Launcher" /f >nul
reg add "HKCU\Software\Classes\edclaude" /v "URL Protocol" /d "" /f >nul
reg add "HKCU\Software\Classes\edclaude\shell\open\command" /ve /d "powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File \"%DEST%\launch.ps1\" \"%%1\"" /f >nul

echo.
echo Installed. The Claude Ed, Ed Ultra and Ed2 buttons on dobbles.ai/hub now open
echo their own Chrome profiles. Sign in to the matching Claude account once in each.
echo.
pause
