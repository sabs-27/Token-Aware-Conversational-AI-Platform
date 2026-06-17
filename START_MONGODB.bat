@echo off
:: Check for Admin
net session >nul 2>&1
if %errorLevel% == 0 (
    echo Starting MongoDB...
    net start MongoDB
    if %errorLevel% == 0 (
        echo MongoDB started successfully
    ) else (
        echo MongoDB is already running or failed to start
    )
) else (
    echo Requesting Admin privileges...
    powershell -Command "Start-Process '%~f0' -Verb RunAs"
    exit /b
)
pause
