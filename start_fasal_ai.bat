@echo off
title Fasal AI - Local Demo Server (http://localhost:3001)
echo ============================================================
echo   Fasal AI (फसल AI) - Starting Local Demo Server...
echo ============================================================
echo.
echo   Once ready, open: http://localhost:3001
echo   Press Ctrl+C to stop the server.
echo.
set ELECTRON_RUN_AS_NODE=1
cd /d "C:\Users\Administrator\.gemini\antigravity\scratch\fasalai"
start "" "http://localhost:3001"
"C:\Users\Administrator\AppData\Local\Programs\antigravity\Antigravity.exe" node_modules\next\dist\bin\next dev -p 3001
pause
