@echo off
title Sara - Build Android Release APK
setlocal enabledelayedexpansion

cd /d "%~dp0"

echo ====================================================================
echo             SARA AI - ANDROID RELEASE APK BUILDER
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

:: 2. Build Production Web Bundle
echo [1/4] Compiling Production Optimized Web Distribution...
call npm run build
if %errorlevel% neq 0 (
    echo [ERROR] Web build failed!
    pause
    exit /b 1
)
echo       Web production build succeeded.

:: 3. Sync Web Assets to Native Android Platform
echo [2/4] Syncing assets to native Android platform...
call npx cap sync android
if %errorlevel% neq 0 (
    echo [ERROR] Capacitor sync failed!
    pause
    exit /b 1
)
echo       Capacitor sync complete.

:: 4. Build Release APK via Gradle
echo [3/4] Building Release APK via Gradle...
cd android

if exist "gradlew.bat" (
    echo       Running Gradle Wrapper assembleRelease...
    call gradlew.bat assembleRelease
    if %errorlevel% equ 0 (
        echo.
        echo ====================================================================
        echo  [SUCCESS] RELEASE APK GENERATED SUCCESSFULLY!
        echo ====================================================================
        echo  Output Location:
        echo  android\app\build\outputs\apk\release\app-release-unsigned.apk
        echo  (or app-release.apk)
        echo.
        echo  You can sign and install this APK on any Android phone.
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
        echo       Running system Gradle assembleRelease...
        call gradle assembleRelease
        if %errorlevel% equ 0 (
            echo [SUCCESS] Release APK Generated at android/app/build/outputs/apk/release/!
            cd ..
            pause
            exit /b 0
        )
    )
)

:: 5. Fallback: Open in Android Studio for signed release APK / AAB Bundle
echo [4/4] Opening native project in Android Studio...
cd ..
call npx cap open android

echo.
echo ====================================================================
echo  To Generate Signed Release APK / Bundle in Android Studio:
echo  1. In Android Studio, go to menu:
echo     "Build" -> "Generate Signed Bundle / APK..."
echo  2. Select "APK" (or "Android App Bundle" for Play Store).
echo  3. Choose your Keystore (or click "Create new..." to create a key).
echo  4. Select "release" build variant and click "Finish".
echo  5. Android Studio will generate the signed production release APK.
echo ====================================================================
pause
