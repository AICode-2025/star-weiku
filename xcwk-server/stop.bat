@echo off
chcp 65001 >nul
echo ============================================
echo   xcwk-server  停止服务
echo ============================================

for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":8899" ^| findstr "LISTENING"') do (
    echo 正在结束进程 PID=%%a ...
    taskkill /f /pid %%a >nul 2>&1
)

echo 已停止。
pause
