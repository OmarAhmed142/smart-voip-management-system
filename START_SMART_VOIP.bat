@echo off
setlocal EnableExtensions EnableDelayedExpansion
title Smart VoIP Management System
cd /d "%~dp0"
set "ROOT=%~dp0"
if not exist "%ROOT%server.js" goto :wrong
set "NODE="
for /f "delims=" %%i in ('where node 2^>nul') do if not defined NODE set "NODE=%%i"
if not defined NODE if exist "%ProgramFiles%\nodejs\node.exe" set "NODE=%ProgramFiles%\nodejs\node.exe"
if not defined NODE goto :nonode
set "MYSQL="
for /f "delims=" %%i in ('where mysql 2^>nul') do if not defined MYSQL set "MYSQL=%%i"
for /d %%d in ("%ProgramFiles%\MySQL\MySQL Server *") do if not defined MYSQL if exist "%%d\bin\mysql.exe" set "MYSQL=%%d\bin\mysql.exe"
if not defined MYSQL goto :nomysql
echo [ok] MySQL found: %MYSQL%
set "DB_USER=root"
set "DB_PASS="
call :try
if errorlevel 1 (
  net start MySQL80 >nul 2>&1
  timeout /t 4 /nobreak >nul
  call :try
)
if errorlevel 1 (
  set /p "DB_PASS=Type the MySQL root password and press Enter: "
  set "MYSQL_PWD=!DB_PASS!"
  call :try
)
if errorlevel 1 goto :noconn
echo [ok] MySQL connected
echo [setup] Creating / upgrading database smart_voip and sample data...
"%MYSQL%" -u%DB_USER% < "%ROOT%db\01_schema.sql" || goto :fail
"%MYSQL%" -u%DB_USER% < "%ROOT%db\02_seed.sql" || goto :fail
echo [ok] Database ready
if not exist "%ROOT%node_modules\multer" (
  echo [setup] First run - installing dependencies...
  call npm install
  if not exist "%ROOT%node_modules\multer" goto :fail
)
set "DB_HOST=127.0.0.1"
set "DB_NAME=smart_voip"
set "PORT=3001"
echo.
echo ============================================================
echo  Smart VoIP: http://localhost:3001
echo  Sign in with your VOIP CONNECT account.
echo  Keep this window open. Ctrl+C stops the server.
echo ============================================================
start "" /min cmd /c "timeout /t 3 /nobreak >nul & start http://localhost:3001"
rem ---------- free port 3001 from an older Smart VoIP window ----------
for /f "tokens=5" %%p in ('netstat -ano ^| findstr ":3001" ^| findstr "LISTENING"') do taskkill /PID %%p /F >nul 2>&1
timeout /t 1 /nobreak >nul

"%NODE%" server.js
pause
exit /b 0
:try
"%MYSQL%" -u%DB_USER% -e "SELECT 1" >nul 2>&1
exit /b %ERRORLEVEL%
:wrong
echo [error] Put this file in the smart-voip-system folder.
pause
exit /b 1
:nonode
echo [error] Node.js not found. Install it from https://nodejs.org
pause
exit /b 1
:nomysql
echo [error] MySQL not found. Install MySQL Server 8 first.
pause
exit /b 1
:noconn
echo [error] Could not connect to MySQL as root. Start MySQL80 service and check the password.
pause
exit /b 1
:fail
echo [error] A setup step failed - read the message above.
pause
exit /b 1
