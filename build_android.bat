@echo off
title Sara - Android App Builder & Sync
echo ========================================================
echo         Sara - Android App Sync & Build Tool
echo ========================================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is required.
    pause
    exit /b 1
)

echo [1/3] Building Web Distribution for Android...
call npm run build

echo [2/3] Syncing assets with Capacitor Android project...
call npx cap sync android

echo [3/3] Opening Android Studio...
call npx cap open android

echo.
echo ========================================================
echo  Android project is synced!
echo  You can now generate debug/release APK in Android Studio.
echo ========================================================
pause
