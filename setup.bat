@echo off
setlocal EnableExtensions

cd /d "%~dp0"

echo ==========================================
echo  Portfolio Setup Check
echo ==========================================
echo.

set "MISSING_CORE=0"
for %%F in (index.html styles.css data.js app.js) do (
  if exist "%%F" (
    echo [OK] Found %%F
  ) else (
    echo [MISSING] %%F not found
    set "MISSING_CORE=1"
  )
)

echo.
if exist "resume.pdf" (
  echo [OK] Found resume.pdf
) else (
  echo [NOTE] resume.pdf not found in "%~dp0".
  echo        Place your resume.pdf here so the "Download Resume" button works.
)

echo.
echo No npm install or build step is required (pure HTML, CSS, and vanilla JS).
echo.

set "HAS_SERVER=0"
where python >nul 2>nul
if %errorlevel%==0 (
  echo [OK] Python found - run.bat will use "python -m http.server".
  set "HAS_SERVER=1"
) else (
  where py >nul 2>nul
  if %errorlevel%==0 (
    echo [OK] Python Launcher ^(py^) found - run.bat will use "py -m http.server".
    set "HAS_SERVER=1"
  )
)

if "%HAS_SERVER%"=="0" (
  where npx >nul 2>nul
  if %errorlevel%==0 (
    echo [OK] npx found - run.bat will use "npx serve".
    set "HAS_SERVER=1"
  ) else (
    echo [WARN] Neither Python nor Node.js ^(npx^) was found on PATH.
    echo        Install Python 3 or Node.js to run a local server with run.bat.
  )
)

echo.
if "%MISSING_CORE%"=="1" (
  echo Setup check failed: one or more core files are missing.
  if /i not "%~1"=="--no-pause" pause
  exit /b 1
)

echo Setup check complete. Run "run.bat" to preview the site locally.
if /i not "%~1"=="--no-pause" pause
exit /b 0
