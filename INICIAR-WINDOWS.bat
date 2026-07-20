@echo off
cd /d "%~dp0"
where python >nul 2>nul
if %errorlevel%==0 (
  start "ROTINA - Servidor" /min cmd /c "cd /d \"%~dp0\" && python -m http.server 8080"
) else (
  start "ROTINA - Servidor" /min cmd /c "cd /d \"%~dp0\" && npx http-server -p 8080 -c-1"
)
timeout /t 2 /nobreak >nul
start "" http://localhost:8080
