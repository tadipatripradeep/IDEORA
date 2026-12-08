@echo off
cd /d "%~dp0"
start "" "http://127.0.0.1:4173/"
where node >nul 2>nul
if %errorlevel%==0 (
  node "%~dp0server.js"
) else (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-server.ps1" -Port 4173
)
