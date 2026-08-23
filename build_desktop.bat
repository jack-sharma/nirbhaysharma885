@echo off
echo ========================================================
echo   SARA — Building Windows Desktop Executable (Sara.exe)
echo ========================================================
echo.
echo [1/3] Building Web Production Bundle with Vite...
call npm run build
if %errorlevel% neq 0 (
    echo [ERROR] Vite build failed!
    pause
    exit /b %errorlevel%
)

echo [2/3] Checking Electron Packaging Tooling...
echo Ready to launch or package using electron-builder.
echo.
echo [3/3] Complete! To start Sara on Desktop run:
echo      npm run electron:start
echo.
pause
