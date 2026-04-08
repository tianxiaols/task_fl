@echo off
echo ========================================
echo Start ChromaDB with v2 API Support
echo ========================================
echo.
echo Stopping old ChromaDB...
taskkill /F /IM python.exe /T 2>nul

echo.
echo Installing latest ChromaDB...
pip install --upgrade chromadb

echo.
echo Setting environment variables...
set ANONYMIZED_TELEMETRY=False
set ALLOW_RESET=True

echo.
echo Starting ChromaDB...
echo.
start "ChromaDB" cmd /k "chroma run --host localhost --port 8000"

echo.
echo ========================================
echo ChromaDB starting with v2 API...
echo Please wait 5 seconds, then run:
echo   node server.js
echo ========================================
echo.
timeout /t 5
pause
