@echo off
setlocal
rem Java no confia en algunos certificados que Windows si acepta (antivirus o proxy
rem que revisan HTTPS). Sin esto Maven falla con "PKIX path building failed".
set "MAVEN_OPTS=%MAVEN_OPTS% -Djavax.net.ssl.trustStoreType=Windows-ROOT"

echo [1/4] Instalando dependencias del frontend...
cd /d "%~dp0frontend"
call npm.cmd ci
if errorlevel 1 goto :error

echo [2/4] Compilando el frontend...
call npm.cmd run build
if errorlevel 1 goto :error

echo [3/4] Copiando el frontend al backend...
cd /d "%~dp0"
powershell -NoProfile -Command "$ErrorActionPreference='Stop'; $s='backend/src/main/resources/static'; if (Test-Path $s) { Remove-Item $s -Recurse -Force }; New-Item -ItemType Directory -Force $s | Out-Null; Copy-Item 'frontend/dist/*' $s -Recurse -Force"
if errorlevel 1 goto :error

echo [4/4] Probando y empaquetando el backend...
cd /d "%~dp0backend"
call mvn clean test package
if errorlevel 1 goto :error

copy /y target\sigocp-backend.jar sigocp-backend.jar >nul
if errorlevel 1 (
  echo.
  echo No se pudo reemplazar sigocp-backend.jar. Si INICIAR.cmd esta abierto, cerralo y volve a ejecutar.
  goto :error
)

echo.
echo Listo. Usa INICIAR.cmd para probar la nueva version.
pause
exit /b 0

:error
echo.
echo La recompilacion fallo. Revisa el mensaje de arriba.
pause
exit /b 1
