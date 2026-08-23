@echo off
title Sara AI - Voice Assistant Launcher

:: ----------------------------------------------------------------------
:: 1. Force Working Directory to Script Location (Fixes System32 issues)
:: ----------------------------------------------------------------------
cd /d "%~dp0"

cls
echo ====================================================================
echo             SARA - VOICE ASSISTANT LAUNCHER ^& DIAGNOSTICS
echo ====================================================================
echo Working Directory: %CD%
echo.

:: ----------------------------------------------------------------------
:: 2. Set Default Environment Variables
:: ----------------------------------------------------------------------
set NODE_ENV=development
set PORT=3000
set HOST=0.0.0.0

:: Create .env from .env.example if missing
if not exist ".env" (
    if exist ".env.example" (
        copy /y ".env.example" ".env" >nul 2>&1
        echo [OK] Created .env configuration file.
    )
)

:: ----------------------------------------------------------------------
:: 3. Auto-Detect Node.js in Standard Windows Locations
:: ----------------------------------------------------------------------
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

:: ----------------------------------------------------------------------
:: 4. Verify Node.js Runtime
:: ----------------------------------------------------------------------
echo [1/3] Checking Node.js Runtime...
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo --------------------------------------------------------------------
    echo [ERROR] NODE.JS NOT FOUND!
    echo.
    echo Node.js is required to run Sara on Windows.
    echo 1. Install Node.js (LTS version) on your system.
    echo 2. During installation, make sure 'Add to PATH' is selected.
    echo 3. After installing, double-click run.bat again.
    echo --------------------------------------------------------------------
    echo.
    echo Press any key to exit...
    pause >nul
    goto :end
)
echo       Node.js is ready.

:: ----------------------------------------------------------------------
:: 5. Verify and Install Dependencies if needed
:: ----------------------------------------------------------------------
echo [2/3] Checking Project Dependencies...
if not exist "node_modules\" (
    echo       First-time launch: Installing packages (please wait 1-2 mins)...
    call npm install --no-audit --no-fund
    if %errorlevel% neq 0 (
        echo.
        echo --------------------------------------------------------------------
        echo [ERROR] NPM INSTALL FAILED!
        echo Please check your internet connection and try running:
        echo npm install
        echo --------------------------------------------------------------------
        echo.
        echo Press any key to exit...
        pause >nul
        goto :end
    )
    echo       Dependencies installed successfully.
) else (
    echo       Dependencies verified.
)

:: ----------------------------------------------------------------------
:: 6. Launch Application & Web Browser
:: ----------------------------------------------------------------------
echo [3/3] Starting Sara Application...
echo.
echo ====================================================================
echo  [OK] SERVER STARTING ON http://localhost:3000
echo  The web app will open automatically in your browser in 2 seconds.
echo  To stop the application, press Ctrl+C in this window.
echo ====================================================================
echo.

:: Open default browser after 2 seconds
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:3000"

:: Start Vite Development Server
call npm run dev -- --host 0.0.0.0 --port 3000

:: If npm run dev fails, try direct fallback
if %errorlevel% neq 0 (
    echo.
    echo [NOTICE] Dev script stopped. Trying direct fallback launcher...
    if exist "node_modules\.bin\vite.cmd" (
        call "node_modules\.bin\vite.cmd" --host 0.0.0.0 --port 3000
    ) else (
        call npx vite --host 0.0.0.0 --port 3000
    )
)

:end
echo.
echo ====================================================================
echo  Sara application process has ended.
echo ====================================================================
echo Press any key to close this window...
pause >nul
