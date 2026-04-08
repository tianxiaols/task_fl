@echo off
chcp 65001 >nul
echo ========================================
echo    判例寻踪 - 本地服务器启动中...
echo ========================================
echo.
echo 启动后请在浏览器访问: http://localhost:8080
echo 按 Ctrl+C 可停止服务器
echo ========================================
echo.
cd /d "%~dp0"
python -m http.server 8080
pause
