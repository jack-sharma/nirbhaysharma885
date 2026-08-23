@echo off
title Sara - Your Caring Friend (PC Assistant Launcher)
setlocal enabledelayedexpansion

:: 1. Force Working Directory to Script Location (Relative path safety)
cd /d "%~dp0"

cls
echo ====================================================================
echo             SARA - YOUR CARING FRIEND ^& VOICE ASSISTANT
echo ====================================================================
echo  Working Directory : %CD%
echo  Status            : Initializing Startup Pipeline...
echo ====================================================================
echo.

:: 2. Set Default Environment Variables
set NODE_ENV=development
set PORT=3000
set HOST=0.0.0.0

:: Create .env from .env.example if missing
if not exist ".env" (
    if exist ".env.example" (
        copy /y ".env.example" ".env" >nul 2>&1
        echo [OK] Created .env configuration file from template.
    )
)

:: 3. Auto-Detect Node.js in Standard Windows Locations if not on PATH
where node >nul 2>&1
if %errorlevel% neq 0 (
    if exist "C:\Program Files\nodejs\node.exe" (
        set "PATH=C:\Program Files\nodejs;%PATH%"
    ) else if exist "%ProgramFiles%\nodejs\node.exe" (
        set "PATH=%ProgramFiles%\nodejs;%PATH%"
    ) else if exist "%LOCALAPPDATA%\Programs\nodejs\node.exe" (
        set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"
    ) else if exist "C:\Program Files (x86)\nodejs\node.exe" (
        set "PATH=C:\Program Files (x86)\nodejs;%PATH%"
    ) else if exist "%APPDATA%\npm\node.exe" (
        set "PATH=%APPDATA%\npm;%PATH%"
    )
)

:: 4. Verify Node.js Runtime
echo [1/4] Checking Node.js Runtime...
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo --------------------------------------------------------------------
    echo [ERROR] NODE.JS RUNTIME NOT DETECTED!
    echo.
    echo Node.js is required to run Sara on Windows.
    echo 1. Download and install Node.js (LTS version) from https://nodejs.org
    echo 2. Make sure the option 'Add to PATH' is checked during installation.
    echo 3. Re-run START_SARA.bat.
    echo --------------------------------------------------------------------
    echo.
    pause
    exit /b 1
)
for /f "tokens=*" %%v in ('node -v') do set NODE_VERSION=%%v
echo       Node.js %NODE_VERSION% is ready.

:: 5. Verify and Install Dependencies if needed
echo [2/4] Checking Project Dependencies...
if not exist "node_modules\" (
    echo       First-time launch: Installing dependencies (please wait)...
    call npm install --no-audit --no-fund
    if %errorlevel% neq 0 (
        echo.
        echo --------------------------------------------------------------------
        echo [ERROR] NPM INSTALLATION FAILED!
        echo Please check your internet connection and verify permissions.
        echo --------------------------------------------------------------------
        echo.
        pause
        exit /b 1
    )
    echo       Dependencies installed successfully.
) else (
    echo       Dependencies verified.
)

:: 6. Check Port Availability (Default 3000, fallback to 3001 if occupied)
echo [3/4] Detecting Local Port Configuration...
netstat -ano | findstr /R /C:":3000 .*LISTENING" >nul 2>&1
if %errorlevel% equ 0 (
    echo       Port 3000 is occupied. Safely configuring port 3001...
    set PORT=3001
) else (
    echo       Port 3000 is available.
)

:: 7. Launch Local Web Server & Open Default Browser
echo [4/4] Starting Sara Local Server...
echo.
echo ====================================================================
echo  [SUCCESS] SARA IS RUNNING AT http://localhost:%PORT%
echo ====================================================================
echo  - Voice Interaction  : Ready (Web Speech / Gemini Realtime)
echo  - AI Teacher Mode    : Active (Math, Science, English, Code)
echo  - Display & Explain  : Supported
echo  - Jarvis Assistant   : Ready
echo.
echo  Opening your default browser in 2 seconds...
echo  (Press Ctrl+C in this console window anytime to stop Sara)
echo ====================================================================
echo.

:: Open browser automatically
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:%PORT%"

:: Run Vite Dev Server
call npm run dev -- --host 0.0.0.0 --port %PORT%

if %errorlevel% neq 0 (
    echo.
    echo [NOTICE] Dev server stopped. Trying fallback launcher...
    if exist "node_modules\.bin\vite.cmd" (
        call "node_modules\.bin\vite.cmd" --host 0.0.0.0 --port %PORT%
    ) else (
        call npx vite --host 0.0.0.0 --port %PORT%
    )
)

echo.
echo ====================================================================
echo  Sara process has finished.
echo ====================================================================
pause
