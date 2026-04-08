@echo off
chcp 65001 >nul
cls

REM Set Hugging Face mirror and cache directory
set HF_ENDPOINT=https://hf-mirror.com
set HF_HOME=%~dp0models\huggingface
set HUGGINGFACE_HUB_CACHE=%~dp0models\huggingface\hub

REM Switch to script directory
cd /d "%~dp0"

echo.
echo ========================================
echo    Knowledge Base System Launcher
echo ========================================
echo.

REM Check Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [Error] Node.js not found. Please install Node.js
    echo Download: https://nodejs.org/
    pause
    exit /b
)

REM Check Python
where python >nul 2>nul
if %errorlevel% neq 0 (
    echo [Warning] Python not found. ChromaDB requires Python 3.8+
    echo.
)

REM Check dependencies
if not exist "node_modules" (
    echo [Info] Installing dependencies...
    call npm install
    echo.
)

echo.
echo ========================================
echo Startup Options:
echo ========================================
echo 1. Start ChromaDB (new terminal window)
echo 2. Start Node.js Server
echo 3. Start Both ChromaDB and Server
echo 4. Start Static File Server (no knowledge base)
echo ========================================
echo.

set /p choice="Please select (1-4): "

if "%choice%"=="1" goto start_chroma
if "%choice%"=="2" goto start_server
if "%choice%"=="3" goto start_both
if "%choice%"=="4" goto start_static
echo [Error] Invalid selection
pause
exit /b

:start_chroma
echo.
echo [Info] Starting ChromaDB...
echo URL: http://localhost:8000
echo.
chroma run --host localhost --port 8000
pause
exit /b

:start_server
echo.
echo [Info] Starting Node.js Server...
echo Home: http://localhost:3000
echo Knowledge Base: http://localhost:3000/knowledge.html
echo.
node server.js
pause
exit /b

:start_both
echo.
echo [Info] Starting ChromaDB...
start "ChromaDB" cmd /k "chroma run --host localhost --port 8000"
timeout /t 3 >nul
echo [Info] Starting Node.js Server...
echo Home: http://localhost:3000
echo Knowledge Base: http://localhost:3000/knowledge.html
echo.
node server.js
pause
exit /b

:start_static
echo.
echo [Info] Starting Static File Server...
echo Home: http://localhost:8080
echo.
npx http-server -p 8080 -c-1
pause
exit /b
