@echo off
chcp 65001 >nul 2>&1
title Port Checker - Starting...

echo.
echo   ======================================
echo   Port Checker - Launcher
echo   ======================================
echo.

:: Check if Node.js is installed
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo   [ERROR] Node.js belum terinstall!
    echo   Download di: https://nodejs.org
    echo.
    pause
    exit /b
)

:: Install dependencies if needed
if not exist "node_modules" (
    echo   Installing dependencies...
    echo.
    npm install
    echo.
)

echo   Starting server...
echo   Buka browser: http://localhost:4444
echo.
echo   Tekan Ctrl+C untuk stop server
echo   ======================================
echo.

:: Open browser automatically
start http://localhost:4444

:: Start server
node server.js

pause
