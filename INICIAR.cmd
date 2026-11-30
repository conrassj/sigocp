@echo off
setlocal
cd /d "%~dp0backend"
echo.
echo   SIGOCP - Gestion de obras
echo   Iniciando backend y frontend en http://localhost:8080
echo   Espera el mensaje Started SigocpApplication y abri esa direccion.
echo   Para detener: Ctrl+C o cerrar esta ventana.
echo.
"%~dp0runtime\bin\java.exe" -jar sigocp-backend.jar --spring.profiles.active=local --server.address=127.0.0.1
echo.
echo El servidor se detuvo. Si el puerto 8080 esta ocupado, cerra la otra instancia.
pause
