@echo off
rem Removes the edclaude:// link handler. Chrome profiles and their sign-ins are left alone.
reg delete "HKCU\Software\Classes\edclaude" /f >nul 2>&1
if exist "%LOCALAPPDATA%\EdClaude" rmdir /s /q "%LOCALAPPDATA%\EdClaude"
echo Removed the Ed Claude launcher.
pause
