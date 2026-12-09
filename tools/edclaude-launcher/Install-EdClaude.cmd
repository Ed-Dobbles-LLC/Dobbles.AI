@echo off
rem Ed Claude launcher installer - single file, no admin needed, safe to run from anywhere.
rem Writes launch.ps1 to %LOCALAPPDATA%\EdClaude and registers the edclaude:// protocol under HKCU.
setlocal
set "DEST=%LOCALAPPDATA%\EdClaude"
if not exist "%DEST%" mkdir "%DEST%"
powershell -NoProfile -Command "[IO.File]::WriteAllBytes('%DEST%\launch.ps1',[Convert]::FromBase64String('IyBFZCBDbGF1ZGUgbGF1bmNoZXIgLSBoYW5kbGVzIGVkY2xhdWRlOi8vIGxpbmtzIGZyb20gdGhlIGRvYmJsZXMuYWkgaHViLgojIE9wZW5zIGNsYXVkZS5haSBpbiBhIGRlZGljYXRlZCBDaHJvbWUgcHJvZmlsZSBwZXIgQ2xhdWRlIGFjY291bnQsIHNvIGVhY2gKIyBwcm9maWxlIHN0YXlzIHNpZ25lZCBpbnRvIGl0cyBvd24gYWNjb3VudC4gQ2hyb21lIGNyZWF0ZXMgdGhlIHByb2ZpbGUgZm9sZGVyCiMgdGhlIGZpcnN0IHRpbWUgaXQgaXMgbGF1bmNoZWQ7IHNpZ24gaW4gdG8gdGhlIHJpZ2h0IGFjY291bnQgb25jZSBwZXIgcHJvZmlsZS4KcGFyYW0oW3N0cmluZ10kVXJpID0gIiIpCgojIE9ubHkgdGhlc2UgdGhyZWUga2V5cyBhcmUgYWNjZXB0ZWQ7IGFueXRoaW5nIGVsc2UgaXMgaWdub3JlZC4KJHByb2ZpbGVzID0gQHsKICAgICJlZCIgICAgICA9ICJDbGF1ZGUtRWQiCiAgICAiZWR1bHRyYSIgPSAiQ2xhdWRlLUVkVWx0cmEiCiAgICAiZWQyIiAgICAgPSAiQ2xhdWRlLUVkMiIKfQoKJGtleSA9ICgkVXJpIC1yZXBsYWNlICdeZWRjbGF1ZGU6KC8vKT8nLCAnJykuVHJpbSgnLycsICcgJykuVG9Mb3dlcigpCmlmICgtbm90ICRwcm9maWxlcy5Db250YWluc0tleSgka2V5KSkgeyBleGl0IDEgfQoKJGNhbmRpZGF0ZXMgPSBAKAogICAgKEpvaW4tUGF0aCAkZW52OlByb2dyYW1GaWxlcyAnR29vZ2xlXENocm9tZVxBcHBsaWNhdGlvblxjaHJvbWUuZXhlJyksCiAgICAoSm9pbi1QYXRoICR7ZW52OlByb2dyYW1GaWxlcyh4ODYpfSAnR29vZ2xlXENocm9tZVxBcHBsaWNhdGlvblxjaHJvbWUuZXhlJyksCiAgICAoSm9pbi1QYXRoICRlbnY6TE9DQUxBUFBEQVRBICdHb29nbGVcQ2hyb21lXEFwcGxpY2F0aW9uXGNocm9tZS5leGUnKQopCiRjaHJvbWUgPSAkY2FuZGlkYXRlcyB8IFdoZXJlLU9iamVjdCB7ICRfIC1hbmQgKFRlc3QtUGF0aCAkXykgfSB8IFNlbGVjdC1PYmplY3QgLUZpcnN0IDEKaWYgKC1ub3QgJGNocm9tZSkgeyBleGl0IDIgfQoKU3RhcnQtUHJvY2VzcyAtRmlsZVBhdGggJGNocm9tZSAtQXJndW1lbnRMaXN0IEAoIi0tcHJvZmlsZS1kaXJlY3Rvcnk9JCgkcHJvZmlsZXNbJGtleV0pIiwgImh0dHBzOi8vY2xhdWRlLmFpL25ldyIpCg=='))"
if not exist "%DEST%\launch.ps1" (echo FAILED: could not write launch.ps1 & pause & exit /b 1)

reg add "HKCU\Software\Classes\edclaude" /ve /d "URL:Ed Claude Launcher" /f >nul
reg add "HKCU\Software\Classes\edclaude" /v "URL Protocol" /d "" /f >nul
reg add "HKCU\Software\Classes\edclaude\shell\open\command" /ve /d "powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File \"%DEST%\launch.ps1\" \"%%1\"" /f >nul

reg query "HKCU\Software\Classes\edclaude\shell\open\command" >nul 2>&1 || (echo FAILED: link handler not registered & pause & exit /b 1)

echo.
echo SUCCESS. Installed to %DEST%
echo Test: press Win+R, type  edclaude://ed2  and press Enter.
echo A Chrome window should open on claude.ai in its own profile.
echo.
pause
