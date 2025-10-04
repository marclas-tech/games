@echo off
echo ========================================
echo    Cyber Hunt - Advanced Threat Detection
echo ========================================
echo.
echo Installing dependencies...
call npm install
echo.
echo Starting the game...
echo The game will open in your default browser.
echo.
call npm run dev
pause
