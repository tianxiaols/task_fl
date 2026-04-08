@echo off
echo ========================================
echo Fix ChromaDB API Version Mismatch
echo ========================================
echo.
echo Problem: ChromaDB server uses v2 API, but client uses v1
echo Solution: Upgrade chromadb to version 1.8.1+
echo.
echo ========================================
echo.

REM Set npm cache to user directory
echo Setting npm cache to user directory...
call npm config set cache "%USERPROFILE%\.npm-cache" --global

echo.
echo Installing chromadb@^1.8.1...
call npm install chromadb@^1.8.1

echo.
if %errorlevel% equ 0 (
    echo ========================================
    echo ✅ Installation successful!
    echo ========================================
    echo.
    echo Now run: node server.js
    echo.
) else (
    echo ========================================
    echo ❌ Installation failed
    echo ========================================
    echo.
    echo Please try running this script as Administrator:
    echo Right-click -^> Run as administrator
    echo.
)

pause
