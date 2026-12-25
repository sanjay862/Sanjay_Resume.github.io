@echo off
setlocal EnableExtensions

cd /d "%~dp0"

set "PORT=8080"
if not "%~1"=="" set "PORT=%~1"

echo ==========================================
echo  Starting Portfolio Local Server
echo  URL: http://127.0.0.1:%PORT%
echo  Press Ctrl+C to stop
echo ==========================================
echo.

where python >nul 2>nul
if %errorlevel%==0 (
  start "" "http://127.0.0.1:%PORT%"
  python -m http.server %PORT% --bind 127.0.0.1
  exit /b %errorlevel%
)

where py >nul 2>nul
if %errorlevel%==0 (
  start "" "http://127.0.0.1:%PORT%"
  py -m http.server %PORT% --bind 127.0.0.1
  exit /b %errorlevel%
)

where npx >nul 2>nul
if %errorlevel%==0 (
  start "" "http://127.0.0.1:%PORT%"
  npx --yes serve . -l %PORT%
  exit /b %errorlevel%
)

echo [ERROR] Python or Node.js ^(npx^) is required to start the local HTTP server.
pause
exit /b 1
