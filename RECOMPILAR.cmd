@echo off
setlocal
cd /d "%~dp0frontend"
call npm.cmd ci
if errorlevel 1 exit /b 1
call npm.cmd run build
if errorlevel 1 exit /b 1
cd /d "%~dp0"
powershell -NoProfile -Command "New-Item -ItemType Directory -Force 'backend/src/main/resources/static' | Out-Null; Copy-Item 'frontend/dist/*' 'backend/src/main/resources/static/' -Recurse -Force"
cd backend
call mvn clean test package
if errorlevel 1 exit /b 1
copy /y target\sigocp-backend.jar sigocp-backend.jar
echo Listo. Usa INICIAR.cmd para probar la nueva version.
pause
