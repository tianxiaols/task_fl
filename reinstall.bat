@echo off
echo ========================================
echo Reinstalling dependencies...
echo ========================================
echo.

cd /d "%~dp0"

echo Removing node_modules...
if exist node_modules rmdir /s /q node_modules

echo.
echo Installing dependencies (chromadb 1.5.6)...
call npm install

echo.
echo ========================================
echo Done! Now restart the server:
echo node server.js
echo ========================================
echo.
pause
