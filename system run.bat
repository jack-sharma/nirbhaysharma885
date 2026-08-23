@echo off
title Sara AI - System Run ^& Browser Launcher

:: ----------------------------------------------------------------------
:: 1. Force Project Directory
:: ----------------------------------------------------------------------
cd /d "%~dp0"

cls
echo ====================================================================
echo             SARA AI - SYSTEM RUN ^& BROWSER LAUNCHER
echo ====================================================================
echo Working Directory: %CD%
echo.

:: ----------------------------------------------------------------------
:: 2. Set Default Environment Variables
:: ----------------------------------------------------------------------
set NODE_ENV=development
set PORT=3000
set HOST=0.0.0.0

if not exist ".env" (
    if exist ".env.example" (
        copy /y ".env.example" ".env" >nul 2>&1
    )
)

:: ----------------------------------------------------------------------
:: 3. Auto-Detect Node.js in Windows Paths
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
:: 4. Verify Node.js
:: ----------------------------------------------------------------------
echo [1/3] Verifying Node.js Environment...
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo --------------------------------------------------------------------
    echo [ERROR] NODE.JS NOT DETECTED!
    echo Please install Node.js (LTS version) on your system
    echo and ensure "Add to PATH" is checked.
    echo --------------------------------------------------------------------
    echo.
    echo Press any key to exit...
    pause >nul
    goto :end
)
echo       Node.js is ready.

:: ----------------------------------------------------------------------
:: 5. Verify Dependencies
:: ----------------------------------------------------------------------
echo [2/3] Checking Dependencies...
if not exist "node_modules\" (
    echo       Installing project dependencies for first launch...
    call npm install --no-audit --no-fund
    if %errorlevel% neq 0 (
        echo.
        echo [ERROR] npm install failed. Please check internet connection.
        echo.
        pause >nul
        goto :end
    )
)
echo       Dependencies verified.

:: ----------------------------------------------------------------------
:: 6. Launch Server and Open Web Browser
:: ----------------------------------------------------------------------
echo [3/3] Launching Sara Web Application on http://localhost:3000 ...
echo.
echo ====================================================================
echo  [OK] SERVER RUNNING AT: http://localhost:3000
echo  The web application is opening in your default browser...
echo  Click "Call" in the application to start talking with Sara!
echo  Press Ctrl+C in this terminal window to stop the server anytime.
echo ====================================================================
echo.

:: Automatically open default browser after 2 seconds
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:3000"

:: Start Vite Development Server
call npm run dev -- --host 0.0.0.0 --port 3000

if %errorlevel% neq 0 (
    if exist "node_modules\.bin\vite.cmd" (
        call "node_modules\.bin\vite.cmd" --host 0.0.0.0 --port 3000
    ) else (
        call npx vite --host 0.0.0.0 --port 3000
    )
)

:end
echo.
echo ====================================================================
echo  Sara application has stopped.
echo ====================================================================
echo Press any key to close this window...
pause >nul
