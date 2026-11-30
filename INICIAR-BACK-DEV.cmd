@echo off
setlocal
cd /d "%~dp0backend"
echo Backend local: http://localhost:8080
echo Para recompilar cambios Java se necesita JDK 21 y Maven 3.9+.
call mvn spring-boot:run -Dspring-boot.run.profiles=local
pause
