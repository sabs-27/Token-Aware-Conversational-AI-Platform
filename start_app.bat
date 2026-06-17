@echo off
setlocal
set ROOT=%~dp0

echo ===================================================
echo           AI ASSISTANT - SMART START
echo ===================================================
echo.

:: STEP 1: Auto-cleanup (kill zombies)
echo [CLEANUP] Killing old processes...
taskkill /F /IM python.exe >nul 2>&1
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 /nobreak >nul
echo [OK] Cleanup complete
echo.

:: STEP 2: Check MongoDB
echo [MONGODB] Checking database...
tasklist /FI "IMAGENAME eq mongod.exe" 2>NUL | find /I /N "mongod.exe" >NUL
if "%ERRORLEVEL%"=="1" (
    echo [WARN] MongoDB not running.
    echo.
    echo Please run START_MONGODB.bat first, then run this again.
    pause
    goto :eof
)
echo [OK] MongoDB running
echo.

:: STEP 3: Start Python (wait for full load)
echo [PYTHON] Starting AI Service...
start "Python AI" cmd /k "cd /d "%ROOT%backend" && call "%ROOT%\.venv\Scripts\activate.bat" && python app.py"
echo Waiting for Python health check on :5000 ...
set /a __PY_RETRY=0
:wait_python
powershell -NoLogo -NoProfile -Command "try { Invoke-WebRequest -UseBasicParsing -Uri http://localhost:5000/health -TimeoutSec 3 | Out-Null; exit 0 } catch { exit 1 }"
if not "%ERRORLEVEL%"=="0" (
    set /a __PY_RETRY+=1
    if %__PY_RETRY% GEQ 20 (
        echo [ERROR] Python AI did not become ready. Check the Python window for errors.
        pause
        goto :eof
    )
    timeout /t 3 /nobreak >nul
    goto :wait_python
)
echo [OK] Python is healthy
echo.

:: STEP 4: Start Node.js
echo [NODE] Starting Auth Backend...
start "Node Backend" cmd /k "cd /d "%ROOT%Ai-Assistant-v2\auth-service" && node server.js"
echo Waiting for Node health check on :5001 ...
set /a __NODE_RETRY=0
:wait_node
powershell -NoLogo -NoProfile -Command "try { Invoke-WebRequest -UseBasicParsing -Uri http://localhost:5001/api/v1/health -TimeoutSec 3 | Out-Null; exit 0 } catch { exit 1 }"
if not "%ERRORLEVEL%"=="0" (
    set /a __NODE_RETRY+=1
    if %__NODE_RETRY% GEQ 20 (
        echo [ERROR] Node backend did not become ready. Check the Node window for errors.
        pause
        goto :eof
    )
    timeout /t 3 /nobreak >nul
    goto :wait_node
)
echo [OK] Node backend is healthy
echo.

:: STEP 5: Start React
echo [REACT] Starting Frontend...
start "React UI" cmd /k "cd /d "%ROOT%ai-assistant-react" && npm run dev"
timeout /t 3 /nobreak >nul
echo [OK] React started
echo.

echo ===================================================
echo            ALL SERVICES RUNNING
echo ===================================================
echo.
echo Opening browser...
timeout /t 2 /nobreak >nul
start http://localhost:3000

echo.
echo IMPORTANT:
echo - Keep the 3 black windows open (Python, Node, React)
echo - To restart: Close those windows, then run this again
echo - If slow: Run CLEANUP.bat first
echo.
pause
endlocal
