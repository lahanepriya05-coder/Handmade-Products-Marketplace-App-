@echo off
setlocal

set "PROJECT_DIR=%~dp0"
if "%PROJECT_DIR:~-1%"=="\" set "PROJECT_DIR=%PROJECT_DIR:~0,-1%"
set "BACKEND_DIR=%PROJECT_DIR%\backend"

echo Starting Kinara frontend and backend...
echo Project: %PROJECT_DIR%

start "Kinara Backend" cmd /k "cd /d ""%BACKEND_DIR%"" && npm start"
start "Kinara Frontend" cmd /k "cd /d ""%PROJECT_DIR%"" && npm run dev"

echo Waiting for the frontend server to start...
timeout /t 5 /nobreak >nul
start "" "http://localhost:5173/"

echo Both services are launching in separate windows.
echo Frontend: http://localhost:5173
echo Backend:  http://localhost:5000
  