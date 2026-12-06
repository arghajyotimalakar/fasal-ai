@echo off
title Fasal AI - Local Demo Server (http://localhost:3001)
echo ============================================================
echo   Fasal AI (फसल AI) - Starting Production Demo Server...
echo ============================================================
echo.
set ELECTRON_RUN_AS_NODE=1
cd /d "C:\Users\Administrator\.gemini\antigravity\scratch\fasalai"

echo Waiting 3 seconds then opening http://localhost:3001 ...
start "" /min cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:3001"
start /wait "" "C:\Users\Administrator\AppData\Local\Programs\antigravity\Antigravity.exe" node_modules\next\dist\bin\next start -p 3001
pause
