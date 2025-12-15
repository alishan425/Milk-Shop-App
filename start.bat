@echo off
cd /d E:\milk-shop-app\frontend

echo Building the Next.js app...
call npm start

if %errorlevel% neq 0 (
    echo Build failed. Exiting...
    pause
    exit /b %errorlevel%
)

echo Starting the production server in a new window...
start "Next.js Server" cmd /k "npm run start"

:: Wait until http://localhost:3000 is available
echo Waiting for server to be ready...
:loop
ping -n 1 localhost >nul
powershell -Command "try { $r = Invoke-WebRequest http://localhost:3000 -UseBasicParsing -TimeoutSec 1; exit 0 } catch { exit 1 }"
if %errorlevel% neq 0 (
    timeout /t 1 >nul
    goto loop
)

echo Server is ready! Opening browser...
start "" http://localhost:3000

pause
