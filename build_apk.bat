@echo off
title Sara - Build Android APK (Debug / Release)
setlocal enabledelayedexpansion

cd /d "%~dp0"

echo ====================================================================
echo             SARA AI - ANDROID APK BUILDER
echo ====================================================================
echo Working Directory: %CD%
echo.

:: 1. Check Node.js
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is required to compile Sara assets.
    echo Please install Node.js (LTS version) and ensure it is added to PATH.
    pause
    exit /b 1
)

:: 2. Build Web Production Bundle
echo [1/4] Compiling Web Application Distribution...
call npm run build
if %errorlevel% neq 0 (
    echo [ERROR] Web build failed!
    pause
    exit /b 1
)
echo       Web build succeeded.

:: 3. Sync Web Assets to Android Project
echo [2/4] Syncing assets to native Android platform...
call npx cap sync android
if %errorlevel% neq 0 (
    echo [ERROR] Capacitor sync failed!
    pause
    exit /b 1
)
echo       Capacitor sync complete.

:: 4. Check for Android SDK / Gradle
echo [3/4] Checking Gradle and Android Build Environment...
cd android

if exist "gradlew.bat" (
    echo       Found Gradle Wrapper. Building Debug APK...
    call gradlew.bat assembleDebug
    if %errorlevel% equ 0 (
        echo.
        echo ====================================================================
        echo  [SUCCESS] APK GENERATED SUCCESSFULLY!
        echo ====================================================================
        echo  Output Location:
        echo  android\app\build\outputs\apk\debug\app-debug.apk
        echo.
        echo  You can copy 'app-debug.apk' directly to your Android device to install.
        echo ====================================================================
        cd ..
        pause
        exit /b 0
    ) else (
        echo [WARNING] Gradle CLI build encountered an issue. Falling back to Android Studio...
    )
) else (
    where gradle >nul 2>&1
    if %errorlevel% equ 0 (
        echo       Running system Gradle...
        call gradle assembleDebug
        if %errorlevel% equ 0 (
            echo [SUCCESS] APK Generated at android/app/build/outputs/apk/debug/app-debug.apk!
            cd ..
            pause
            exit /b 0
        )
    )
)

:: 5. Fallback: Open in Android Studio
echo [4/4] Opening native project in Android Studio...
cd ..
call npx cap open android

echo.
echo ====================================================================
echo  To build APK inside Android Studio:
echo  1. Wait for Gradle sync to complete in Android Studio.
echo  2. Click "Build" in the top menu -> "Build Bundle(s) / APK(s)" -> "Build APK(s)".
echo  3. Click "locate" when notification appears to get your .apk file.
echo ====================================================================
pause
