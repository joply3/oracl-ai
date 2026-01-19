@echo off
echo ========================================
echo  ORACL Trencher - Local Server
echo ========================================
echo.
echo Starting server on http://localhost:8000
echo.
echo Press CTRL+C to stop the server
echo ========================================
echo.

timeout /t 2 /nobreak >nul

start http://localhost:8000

python -m http.server 8000

pause
