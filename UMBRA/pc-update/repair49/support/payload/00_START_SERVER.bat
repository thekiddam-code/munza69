@echo off
setlocal
cd /d "%~dp0"
title ICARUS - START SERVER
echo ICARUS / UMBRA PC SERVER
echo Keep this window open while using UMBRA.
echo.
if not exist "server.py" (
 echo ERROR: This starter must stay beside server.py in your original installation.
 pause
 exit /b 1
)
where py >nul 2>&1
if errorlevel 1 (
 python server.py
) else (
 py -3 server.py
)
echo.
echo Server stopped. If an error appears above, keep it for troubleshooting.
pause
