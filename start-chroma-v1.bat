@echo off
echo ========================================
echo Downgrade ChromaDB to support v1 API
echo ========================================
echo.
echo Current issue:
echo - ChromaDB server: v2 API only (v1 deprecated)
echo - chromadb client: v1 API
echo.
echo Solution: Use older ChromaDB server that supports v1 API
echo.
echo ========================================
echo.
echo Stopping current ChromaDB...
taskkill /F /IM python.exe /T 2>nul

echo.
echo Installing chromadb 0.4.15 (with v1 API support)...
pip install chromadb==0.4.15

echo.
echo Starting ChromaDB with v1 API...
echo.
start "ChromaDB v1" cmd /k "set ANONYMIZED_TELEMETRY=False && chroma run --host localhost --port 8000"

echo.
echo ========================================
echo ChromaDB starting...
echo Please wait 10 seconds, then run:
echo   node server.js
echo ========================================
echo.
timeout /t 10
pause
