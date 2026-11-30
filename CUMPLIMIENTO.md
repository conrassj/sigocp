# Revisión de requisitos SIGOCP

Fecha: 30 de noviembre de 2026. Referencias: Especificacion Casos de Uso - Practica Profesionalizante 2 - SIGOCP.pdf (13 páginas), Practica_Profesionalizante_2.docx y Diagrama obra.drawio. El PDF contiene 12 casos detallados y el diagrama 17 operaciones; sus numeraciones no son equivalentes. Las propuestas de la sección «Mejoras» se incluyeron a pedido del equipo.

## Casos de uso principales

| PDF | Requisito | Resultado de la revisión |
|---|---|---|
| 1 | Crear/configurar obra | Alta restringida a administrador, presupuesto no negativo, fechas válidas, estado Iniciada. |
| 2 | Cambiar estado | Admin/dueño asignado; bloqueo operativo en pausada/finalizada. Con pendientes solo el admin puede finalizar y debe confirmar la advertencia. |
| 3 | Registrar gasto | Admin/jefe; siempre pendiente, factura opcional marcada como faltante, no impacta el costo confirmado. |
| 4 | Validar/rechazar | Admin/dueño; motivo de rechazo persistido. La misma persona que cargó no puede confirmar. Notificación interna y cola de correo. |
| 5 | Modificar confirmado | Antes el jefe podía editar y el dueño no: corregido. Solo admin/dueño, motivo obligatorio, auditoría con autor/fecha/importes. Importe cero permite anulación económica conservando el historial. |
| 6 | Movimiento de stock | Entradas/salidas por admin/jefe. Una salida manual insuficiente se rechaza. Historial consultable. |
| 7 | Alerta automática | El servidor evalúa mínimo y existencias; la interfaz muestra stock bajo hasta reponerlo. Los cambios propios se refrescan inmediatamente y las otras sesiones cada 30 segundos mientras están visibles. |
| 8 | Parte diario | Admin/jefe y operario para sí mismo. Horas, tareas y lista de materiales. El consumo se descuenta en la misma transacción; un faltante conserva el parte y queda como stock negativo con alerta. Partes sin endpoint de edición/borrado. |
| 9 | Estado y desvíos | Dashboard y reportes comparan presupuesto con gastos confirmados y mano de obra registrada. Exceso resaltado y alerta explícita. No se computan pendientes ni rechazados como gasto confirmado. |
| 10 | Factura digital | Archivo .pdf hasta 10 MB, parsing con PDFBox, rechazo de PDF dañado/protegido/vacío, asociación obligatoria al gasto, descarga protegida. |
| 11 | Histórico documental | Nueva biblioteca con listado cronológico, proyecto, proveedor/búsqueda, estado y rango de fechas; acceso filtrado por empresa/obra. |
| 12 | Autenticación/permisos | JWT, refresh y BCrypt; cuentas activas y roles verificados en servidor. El menú adapta opciones; una URL directa no permite saltar permisos. |

Diagrama: UC01/02→caso1; UC03→2; UC04→usuarios/roles; UC05/06/07/08/09→casos3/10/4/4/5; UC10/11/12→6/stock/7; UC13/14→8; UC15/16→9; UC17→descarga PDF. El Word describe estos mismos módulos y excluye contabilidad externa, compras automáticas, inmobiliaria, app móvil nativa y sistemas fiscales; se mantienen fuera del alcance.

## Mejoras incorporadas

| Propuesta del PDF | Implementación y límite |
|---|---|
| Clonar configuraciones/presupuestos | Botón en el detalle; abre una nueva obra con datos base y avance cero. No clona gastos ni consumos. |
| Cierre financiero automático | Snapshot PDF persistido al pasar a Finalizada, descargable desde la obra. Repetir el mismo estado no duplica cierres. |
| OCR de facturas | Lectura de PDF digital y Tesseract para escaneados, máximo tres páginas. Campos sugeridos, siempre revisables; requiere internet para descargar el motor/modelo la primera vez. |
| Aviso de gasto rechazado | Alerta interna y correo en cola al autor del gasto. SMTP queda configurable; no se verificó entrega real sin credenciales. |
| Justificación firmada del ajuste | Motivo obligatorio asociado a la cuenta autenticada y fecha. Es atribución de autoría en auditoría; no es firma digital certificada. |
| QR de inventario | Descarga de etiquetas y escáner por cámara; valida empresa/material antes de seleccionar. Cámara dependiente de permiso y HTTPS/localhost. |
| Cotización automática por stock bajo | Email del proveedor en catálogo, cola persistida sin duplicados en el mismo episodio de stock bajo. No compra automáticamente. SMTP requiere configuración. |
| Borrador sin conexión | Guardar/recuperar en el navegador por empresa/usuario. No se envía hasta confirmar. No es una aplicación PWA instalable ni sincroniza sola. |
| Proyección lineal | Estimación del costo final a partir de costos y avance; sin avance informa que no hay base suficiente. |
| Compresión PDF | PDFBox guarda con compresión sin pérdida y se conserva la versión menor; documentos firmados mantienen el original. No garantiza reducir todos los archivos. |
| ZIP documental | Descarga de la selección filtrada, agrupada por mes; límite total 100 MB por petición. |
| Doble factor SMS | Twilio Verify integrado, teléfono por usuario, pantalla de código, tokens solo tras validarlo. Desactivado para cuentas demo; activación requiere credenciales del proveedor. |

## Pedido adicional del profesor

Exportación Excel real `.xlsx` en la cabecera superior de stock, gastos, obras, personal, partes, etapas, usuarios, catálogo y biblioteca. Se exportan los registros autorizados y filtrados de cada listado. Las filas usan títulos legibles, números, autofiltro y encabezado congelado. Un texto que comienza con `=` permanece texto, no se transforma en fórmula. El operario exporta su información disponible; no se le presenta un reporte financiero incompleto.

## Evidencia y límites de prueba

- 11 pruebas Java sin fallos.
- 104 verificaciones HTTP contra una base H2 descartable: cuatro roles, aislamiento, rechazo y ajustes, parte propio, faltante negativo, archivos válidos/corruptos, biblioteca/ZIP, cierre y bloqueo de operaciones, cola de correos y rechazo de SMS sin proveedor.
- Prueba de archivo Excel reabierto con ExcelJS y descarga del navegador reabierta con openpyxl: cantidades numéricas, filtros y solo cuatro registros de stock bajo en la prueba.
- Navegador: login, filtros de inventario, biblioteca, descarga Excel/PDF, lectura de proveedor e importe de factura digital y de PDF escaneado, formulario de operario y recuperación de borrador.
- Los envíos reales SMTP/SMS y una cámara física requieren configuración/hardware del equipo. No se afirma que hayan sido probados con servicios reales.
- La base utilizada para las pruebas es descartable. La base existente del usuario no se modificó. Conservar respaldo antes de migrar datos a esta versión.

## Decisiones de compatibilidad

Se conserva el estado adicional En curso de la versión anterior como estado operativo. Las salidas manuales siguen impidiendo stock negativo; solamente el parte permite un faltante porque así lo exige expresamente el flujo alternativo 8.4a. La mano de obra es un costo calculado a partir de partes, separado de las facturas pendientes. Las obras privadas son accesibles solo a la empresa y al personal expresamente asignado; el portal público no muestra costos ni documentos.

Prueba adicional de persistencia: la primera escritura de una base local descartable funcionó, pero tras reiniciar Java el entorno restringido de esta sesión reportó H2 como solo lectura (error 90097 al guardar el token). No se pudo validar el reinicio persistente aquí. Se debe verificar iniciando el programa desde Windows fuera de esta sesión; no se modificó la base del usuario para sortear esa restricción.
