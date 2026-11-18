@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"

echo ============================================
echo   bxb-backend  一键启动
echo ============================================
echo.

rem ---- 定位 php.exe ----
set "PHPEXE="
for /f "delims=" %%i in ('where php 2^>nul') do if not defined PHPEXE set "PHPEXE=%%i"

if not defined PHPEXE (
    echo [错误] 未找到 php，请确认 PHP 已加入系统 PATH
    pause
    exit /b 1
)
echo PHP: %PHPEXE%

rem ---- 推导扩展目录 ----
for %%i in ("%PHPEXE%") do set "PHPDIR=%%~dpi"
set "EXTDIR=%PHPDIR%ext"
echo EXT: %EXTDIR%
echo.

rem ---- 端口检查 ----
netstat -ano | findstr ":8899" | findstr "LISTENING" >nul
if %errorlevel%==0 (
    echo [提示] 8899 端口已在运行，无需重复启动。
    goto :show
)

echo [1/2] 正在启动 PHP 开发服务器 ...
start "bxb-backend-server" "%PHPEXE%" -d "extension_dir=%EXTDIR%" -d extension=gd -S 127.0.0.1:8899 -t public public/router.php
timeout /t 3 >nul

netstat -ano | findstr ":8899" | findstr "LISTENING" >nul
if %errorlevel%==0 (
    echo [2/2] 启动成功。
) else (
    echo [2/2] 启动失败，请检查 PHP 配置。
    pause
    exit /b 1
)

:show
echo.
echo   后台登录: http://127.0.0.1:8899/admin/Login/index
echo   接口示例: http://127.0.0.1:8899/api/Sucai/findList
echo   账号密码: admin / 123456
echo.
echo   验证码若仍不显示，请用管理员权限把
echo   %PHPDIR%php.ini 里的 ";extension=gd" 改成 "extension=gd"
echo.
echo   停止服务请双击 stop.bat
echo ============================================
pause
