@echo off
setlocal
rem Usa los certificados de Windows para que Maven pueda descargar dependencias.
set "MAVEN_OPTS=%MAVEN_OPTS% -Djavax.net.ssl.trustStoreType=Windows-ROOT"
cd /d "%~dp0backend"
echo Backend local: http://localhost:8080
echo Para recompilar cambios Java se necesita JDK 21 y Maven 3.9+.
call mvn spring-boot:run -Dspring-boot.run.profiles=local
pause
