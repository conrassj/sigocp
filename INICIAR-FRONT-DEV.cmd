@echo off
setlocal
cd /d "%~dp0frontend"
where npm.cmd >nul 2>&1
if errorlevel 1 (
  echo Instala Node.js 22 LTS para desarrollar. Para probar sin instalar usa INICIAR.cmd.
  pause
  exit /b 1
)
if not exist node_modules call npm.cmd ci
if errorlevel 1 (
  pause
  exit /b 1
)
call npm.cmd run dev
pause
