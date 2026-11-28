@echo off
setlocal
cd /d "%~dp0"
echo Stop the server normally before setup. Blank answers keep your saved choices.
where py >nul 2>&1
if errorlevel 1 (
 python "%~dp0_UMBRA_TOOLS\configure_host_actions.py" "%~dp0."
) else (
 py -3 "%~dp0_UMBRA_TOOLS\configure_host_actions.py" "%~dp0."
)
pause
