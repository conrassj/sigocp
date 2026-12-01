# SIGOCP: inicio para la presentación

1. Descargar **SIGOCP-Windows.zip** desde los archivos de esta versión (Assets).
2. Extraer todo en una carpeta nueva de Windows de 64 bits. No ejecutar dentro del ZIP.
3. Abrir `SIGOCP/INICIAR.cmd` y esperar `Started SigocpApplication`.
4. Abrir http://localhost:8080. Mantener la ventana del servidor abierta.

El paquete incluye Java 21, backend y frontend compilados. No requiere instalar Node, Maven, MySQL ni XAMPP para ejecutarlo. El ZIP de código fuente que ofrece GitHub por separado no incluye estos binarios.

## Usuarios

Contraseña de las cuatro cuentas: **SigoCP2026!**. El ingreso pide solamente correo y contraseña.

| Correo | Perfil |
|---|---|
| admin@sigocp.demo | Administrador |
| dueno@sigocp.demo | Dueño de obra |
| jefe@sigocp.demo | Jefe de obra |
| empleado@sigocp.demo | Empleado |

En el primer inicio se crea una base H2 local con Constructora Horizonte, cuatro obras, ocho fichas de personal, ocho materiales y gastos y partes de ejemplo. No se incluyen bases ni comprobantes personales. Para conservar la demostración limpia, extraer en una carpeta nueva y no copiar datos de instalaciones anteriores.

Los datos posteriores quedan en `backend/data/`; los PDF adjuntos en `backend/uploads/`. No compartir esas carpetas sin revisar su contenido. Para respaldar, detener primero el servidor.

## Antes de presentar

Probar el inicio y las cuatro cuentas en la notebook. Detener con Ctrl+C, volver a iniciar y confirmar que se puede ingresar. Si el puerto 8080 está ocupado, cerrar la otra instancia. SMTP y SMS requieren configuración externa; la demostración principal no depende de ellos.

Incluye la última interfaz de ingreso sin campo Empresa, logo, mejoras de lectura de facturas, rechazo de gastos y administración de constructoras. La guía privada de exposición no forma parte de esta entrega.
