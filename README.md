# SIGOCP

Sistema de gestión de obras y costos para Práctica Profesionalizante 2. Frontend React, API Spring Boot y base H2 persistente para la presentación local.

## Descargar listo para Windows

Ir a [la última versión](https://github.com/conrassj/sigocp/releases/latest) y descargar **SIGOCP-Windows.zip**. Extraer todo en una carpeta nueva, abrir `INICIAR.cmd` y entrar a http://localhost:8080. Ver [instrucciones y cuentas](ENTREGA.md).

## Inicio desde la terminal de Visual Studio Code

Requisitos: Node.js 22.13+ o 24, JDK 21 y Maven 3.9+. No hace falta MySQL para el perfil local.

Terminal 1, desde la carpeta del proyecto:

```powershell
cd backend
mvn spring-boot:run "-Dspring-boot.run.profiles=local"
```

Terminal 2:

```powershell
cd frontend
npm ci
npm run dev
```

Abrir http://localhost:5173. El frontend redirige las peticiones `/api` al backend en el puerto 8080. Cada terminal debe permanecer abierta. Los archivos `INICIAR-BACK-DEV.cmd` e `INICIAR-FRONT-DEV.cmd` ejecutan esos mismos comandos.

## Versión portátil para Windows

El ZIP de distribución incluye `runtime/` (Java 21) y `backend/sigocp-backend.jar`, que contiene el frontend compilado. Extraer todo y ejecutar `INICIAR.cmd`, luego abrir http://localhost:8080. También se puede iniciar desde una terminal:

```powershell
cd backend
../runtime/bin/java.exe -jar sigocp-backend.jar --spring.profiles.active=local --server.address=127.0.0.1
```

El repositorio GitHub contiene el código y las pruebas. No versiona dependencias instaladas, Java portátil, binarios generados, datos personales ni facturas. Para compilar la versión integrada, ejecutar `RECOMPILAR.cmd` con las herramientas indicadas arriba. En Linux/macOS se pueden ejecutar los comandos equivalentes con Java 21; el runtime incluido en el ZIP es solamente para Windows x64.

## Cuentas de demostración

Contraseña: **SigoCP2026!**. El ingreso selecciona automáticamente la empresa inicial (ID 1); solo solicita correo y contraseña.

| Cuenta | Perfil |
|---|---|
| admin@sigocp.demo | Administrador |
| dueno@sigocp.demo | Dueño de obra |
| jefe@sigocp.demo | Jefe de obra |
| empleado@sigocp.demo | Operario |

Se crean en el primer inicio local si la base no contiene empresas. Son cuentas ficticias para la presentación. El administrador crea obras, usuarios y personal; el dueño supervisa y valida; el jefe registra la operación; el operario carga solamente sus propios partes y consulta su obra asignada. Quien registra un gasto no puede confirmarlo con la misma cuenta.

## Datos existentes y actualización

La base se guarda en `backend/data/sigocp.mv.db`; las facturas en `backend/uploads/`. No se publican en GitHub. Cada compañero tendrá su propia base local al iniciar la aplicación.

Para conservar datos de una versión anterior: detener ambos servidores, hacer una copia de seguridad de las carpetas `backend/data/` y `backend/uploads/` y copiarlas a la misma ubicación de la nueva versión **antes del primer inicio**. El perfil local agrega las nuevas tablas y columnas con Hibernate `update`. Conservar la copia de seguridad para poder volver a la versión anterior; nunca copiar una base mientras Java la está usando. No ejecutar simultáneamente dos instancias sobre el mismo archivo H2.

## Funciones

- Obras y estados, asignación por roles, portal público limitado y clonación de configuración/presupuesto.
- Gastos pendientes, confirmación por otra persona, rechazo con motivo y rectificación/anulación de confirmados con auditoría.
- Materiales, entradas/salidas, historial y alertas. Una salida manual sin stock se rechaza. Un parte diario sí conserva el trabajo y registra el faltante como stock negativo, según el caso de uso 8.
- Partes con múltiples consumos, horas y costo laboral; borradores locales que solo se envían al pulsar Guardar.
- Facturas PDF verificadas y comprimidas sin pérdida cuando resulta más pequeño; biblioteca con filtros y ZIP por meses. Los originales firmados se preservan.
- Botón **Exportar Excel** en la cabecera de cada listado, con los filtros aplicados, importes numéricos, encabezados y autofiltro. PDF financiero descargable.
- Cierre financiero automático y persistido al finalizar una obra. Con gastos pendientes se exige confirmación expresa del administrador.
- Desvíos presupuestarios y proyección orientativa `costo / porcentaje de avance`. No es una predicción garantizada ni incorpora inflación.
- Etiquetas QR por material y lector con cámara en los formularios de movimientos/partes. La cámara requiere HTTPS o localhost y permiso del usuario.
- Lectura asistida de facturas: extrae texto de PDF digital y usa Tesseract para páginas escaneadas (hasta tres páginas). Siempre revisar los valores detectados antes de guardar. La primera carga del motor OCR y del idioma necesita internet.
- Cola de correos de rechazo/cotización y doble factor SMS integrados; ver `INTEGRACIONES.md` para activarlos. Por defecto no se envían mensajes externos.

## Arquitectura para explicar en clase

El navegador ejecuta React. Los componentes muestran los datos y envían solicitudes HTTP con un token JWT a la API. Los controladores de Spring validan el formato y los permisos del rol; los servicios aplican las reglas de negocio; los repositorios JPA acceden a la base. Todas las consultas de negocio se filtran por empresa y obra asignada.

Las transacciones agrupan operaciones que deben guardarse juntas: por ejemplo, un parte diario, sus materiales y sus movimientos. Los cambios de inventario se serializan por obra para evitar descuentos simultáneos inconsistentes. El historial registra quién ajustó un gasto, cuándo, el importe anterior/nuevo y la justificación. Los cierres conservan el resultado financiero del momento.

Estructura:

- `frontend/src/main.jsx`: punto de entrada; monta la aplicación.
- `frontend/src/App.jsx`: decide entre portal ciudadano, ingreso y espacio de trabajo.
- `frontend/src/pages/`: una pantalla por archivo (dashboard, proyectos, gastos, materiales, partes, etapas, reportes, facturas, usuarios, configuración, ingreso y portal).
- `frontend/src/components/`: piezas reutilizables: `ui/` (tablas, diálogos, indicadores), `layout/` (menú, barra superior, cabecera, filtros), `dialogs/` (formularios, confirmaciones y detalles).
- `frontend/src/context/WorkspaceContext.jsx`: estado compartido del espacio de trabajo (datos, navegación, filtros, diálogos y avisos).
- `frontend/src/hooks/`: carga y refresco de datos, filtros de listados y avisos.
- `frontend/src/domain/`: reglas sin interfaz: permisos por rol, costos y desvíos, alertas, filtros y filas de exportación.
- `frontend/src/config/`: definición de formularios y del menú.
- `frontend/src/services/api.js`: HTTP, sesión y renovación de tokens.
- `frontend/src/services/exports.js`: generación Excel y PDF.
- `frontend/src/services/enhancements.jsx`: QR y lectura OCR.
- `backend/src/main/java/com/sigocp/controller`: endpoints HTTP.
- `backend/src/main/java/com/sigocp/service`: reglas de negocio y servicios externos.
- `backend/src/main/java/com/sigocp/entity`, `repository`, `dto`, `mapper`: persistencia y contratos.
- `backend/src/main/java/com/sigocp/security`: autenticación JWT y contexto de empresa.

## Pruebas

```powershell
cd backend
mvn test
```

Para las pruebas de API, iniciar una instancia **descartable**, nunca la base del equipo:

```powershell
cd backend
java -jar target/sigocp-backend.jar --spring.profiles.active=local --server.port=8081 "--spring.datasource.url=jdbc:h2:mem:tests;DB_CLOSE_DELAY=-1" --spring.jpa.hibernate.ddl-auto=create-drop
```

Desde la raíz, `node pruebas-api.mjs http://127.0.0.1:8081`. Reiniciar esa instancia antes de repetir: el script crea y modifica registros. Para exportaciones: `cd frontend` y `node pruebas-exportacion.mjs`.

La revisión de requisitos y los límites de verificación están en `CUMPLIMIENTO.md`. Para una publicación en internet hay que configurar HTTPS, una clave JWT propia mediante `SIGOCP_JWT_SECRET`, credenciales reales, respaldos y una base de datos administrada. El modo portátil está destinado a la demostración local.

## Varias constructoras por administrador

En Configuración, Crear constructora abre un espacio vacío y vincula una cuenta administradora. El selector del menú permite cambiar entre las constructoras creadas por esa cuenta y volver a la original. Cada cambio emite una sesión para la empresa elegida y limpia los datos de pantalla; no otorga acceso a empresas ajenas. La cuenta vinculada conserva inicialmente el email, contraseña y configuración SMS del administrador creador.

Prueba en una base descartable: `node pruebas-constructoras.mjs http://127.0.0.1:8082`.
