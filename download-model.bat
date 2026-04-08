@echo off
chcp 65001 >nul
cls
echo.
echo ========================================
echo    Download Hugging Face Model
echo ========================================
echo.
echo Downloading to: %~dp0models\
echo Model: all-MiniLM-L6-v2 (~90MB)
echo Using China mirror: hf-mirror.com
echo.

REM Set environment variables
set HF_ENDPOINT=https://hf-mirror.com
set HF_HOME=%~dp0models\huggingface
set HUGGINGFACE_HUB_CACHE=%~dp0models\huggingface\hub

node download-model.js

if %errorlevel% equ 0 (
    echo.
    echo ========================================
    echo ✅ Model downloaded successfully!
    echo ========================================
    echo.
    echo Location: %~dp0models\huggingface\hub
    echo.
    echo You can now start the server and upload documents!
    echo Run: start-knowledge.bat
    echo.
) else (
    echo.
    echo ❌ Download failed. Please check your network connection.
    echo.
)

pause
