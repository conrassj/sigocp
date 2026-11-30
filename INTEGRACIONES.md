# Integraciones externas

Estas integraciones están implementadas pero apagadas o sin credenciales por defecto. No se enviaron SMS ni correos reales durante las pruebas. No guardar secretos en archivos que se suban al repositorio.

## Correo SMTP

Configurar variables de entorno antes de iniciar el backend. Spring Boot toma las variables `SPRING_MAIL_*` automáticamente. Ejemplo de nombres (reemplazar los valores en la propia terminal):

```powershell
$env:SPRING_MAIL_HOST="smtp.tu-proveedor.com"
$env:SPRING_MAIL_PORT="587"
$env:SPRING_MAIL_USERNAME="usuario"
$env:SPRING_MAIL_PASSWORD="contraseña-de-aplicacion"
$env:SPRING_MAIL_PROPERTIES_MAIL_SMTP_AUTH="true"
$env:SPRING_MAIL_PROPERTIES_MAIL_SMTP_STARTTLS_ENABLE="true"
$env:SIGOCP_MAIL_FROM="notificaciones@tu-dominio.com"
$env:SIGOCP_MAIL_ENABLED="true"
```

El backend revisa la cola cada 60 segundos, hasta 20 mensajes por vuelta y hasta tres intentos. En Configuración se ven estados y se pueden reactivar intentos fallidos. Los rechazos notifican a quien cargó el gasto. Para cotizaciones, completar el email del proveedor en el material. Se encola una solicitud cuando el stock está en el mínimo o debajo; no se repite durante el mismo episodio. Al reponerse por encima del mínimo se habilita otro aviso futuro. Es una solicitud de cotización, no una compra.

Antes de habilitar SMTP en una base de demostración, revisar sus destinatarios pendientes: puede haber cuentas ficticias. El servicio entrega al SMTP; la aceptación por el servidor no garantiza llegada a la bandeja de entrada. Un corte justo después del envío puede producir reintento duplicado; no usar la cola como comprobante fiscal.

## Segundo factor por SMS

Se integra Twilio Verify: crear una cuenta y un servicio Verify, y configurar:

```powershell
$env:TWILIO_ACCOUNT_SID="AC..."
$env:TWILIO_AUTH_TOKEN="..."
$env:TWILIO_VERIFY_SERVICE_SID="VA..."
```

En Usuarios, registrar el teléfono en formato internacional (por ejemplo `+549...`) y activar «Exigir código SMS al ingresar». Solo hacerlo cuando el proveedor esté configurado. Las cuentas demo no lo tienen activado. Tras validar la contraseña, se solicita un código al proveedor; únicamente al verificarlo se emiten los tokens. Sin proveedor o con código inválido se deniega el acceso, no existe un código de prueba universal. El reenvío tiene una pausa de 60 segundos; Twilio controla la caducidad y límites del código. Las cuentas de prueba del proveedor pueden requerir verificar previamente los teléfonos y sus envíos pueden tener costo.

## OCR y QR

La factura se procesa en el navegador; el modelo OCR se descarga cuando se necesita. No se envía la factura a un servicio de reconocimiento. Los PDF con texto se leen sin OCR. El reconocimiento devuelve sugerencias y no guarda ni confirma gastos automáticamente. Probar con una factura de buena resolución; documentos borrosos o diseños distintos pueden requerir completar los campos manualmente.

El QR contiene solamente sistema, empresa e identificador de material. Escanearlo selecciona el material en el formulario; no registra un movimiento sin cantidad y confirmación del usuario. Para usar cámara desde un teléfono en la red se requiere servir la aplicación por HTTPS.

Referencias: [Twilio Verify](https://www.twilio.com/docs/verify/api), [PDFBox](https://pdfbox.apache.org/3.0/migration.html), [Tesseract.js](https://github.com/naptha/tesseract.js).
