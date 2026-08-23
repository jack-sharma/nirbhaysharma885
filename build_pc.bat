@echo off
title Sara - PC Production Builder
echo ========================================================
echo         Building Sara Production Package for PC
echo ========================================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is required.
    pause
    exit /b 1
)

if not exist "node_modules\" (
    echo Installing dependencies...
    call npm install
)

echo Building production static bundle into dist/...
call npm run build

if %errorlevel% equ 0 (
    echo.
    echo ========================================================
    echo  Build Successful! Production assets are in \dist folder.
    echo  You can deploy these files or package with Electron/NW.js.
    echo ========================================================
) else (
    echo [ERROR] Build failed. Check the logs above.
)
pause
