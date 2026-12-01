-- =========================================================
-- SIGOCP - Script de creacion de esquema PostgreSQL
-- Sistema de Gestion de Obras de Construccion - SaaS Multi-Tenant
--
-- Nota: si spring.jpa.hibernate.ddl-auto=update (configuracion por
-- defecto en application.properties), Hibernate ya crea y actualiza
-- estas tablas automaticamente al levantar la aplicacion, por lo que
-- este script es opcional y sirve como referencia / para entornos
-- donde se prefiera gestionar el DDL manualmente
-- (spring.sql.init.mode=always y spring.jpa.hibernate.ddl-auto=none).
-- =========================================================

CREATE TABLE IF NOT EXISTS tenants (
    id                      BIGSERIAL PRIMARY KEY,
    nombre_empresa          VARCHAR(200)  NOT NULL,
    identificador_fiscal    VARCHAR(50)   NOT NULL UNIQUE,
    tipo_plan               VARCHAR(30)   NOT NULL,
    estado_pago             VARCHAR(30)   NOT NULL,
    creado_en               TIMESTAMP     NOT NULL DEFAULT now(),
    updated_at              TIMESTAMP     NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS usuarios (
    id              BIGSERIAL PRIMARY KEY,
    tenant_id       BIGINT        NOT NULL,
    nombre          VARCHAR(150)  NOT NULL,
    email           VARCHAR(150)  NOT NULL,
    password_hash   VARCHAR(255)  NOT NULL,
    rol             VARCHAR(30)   NOT NULL,
    activo          BOOLEAN       NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP     NOT NULL DEFAULT now(),
    updated_at      TIMESTAMP     NOT NULL DEFAULT now(),
    CONSTRAINT uk_usuario_email_tenant UNIQUE (email, tenant_id),
    CONSTRAINT fk_usuario_tenant FOREIGN KEY (tenant_id) REFERENCES tenants (id)
);
CREATE INDEX IF NOT EXISTS idx_usuarios_tenant ON usuarios (tenant_id);

CREATE TABLE IF NOT EXISTS obras (
    id                      BIGSERIAL PRIMARY KEY,
    tenant_id               BIGINT          NOT NULL,
    nombre_proyecto         VARCHAR(200)    NOT NULL,
    ubicacion               VARCHAR(300),
    presupuesto_inicial     NUMERIC(18,2)   NOT NULL,
    estado                  VARCHAR(20)     NOT NULL DEFAULT 'INICIADA',
    fecha_inicio            DATE,
    creado_por              BIGINT,
    created_at              TIMESTAMP       NOT NULL DEFAULT now(),
    updated_at              TIMESTAMP       NOT NULL DEFAULT now(),
    CONSTRAINT fk_obra_tenant FOREIGN KEY (tenant_id) REFERENCES tenants (id)
);
CREATE INDEX IF NOT EXISTS idx_obras_tenant ON obras (tenant_id);

CREATE TABLE IF NOT EXISTS gastos (
    id                      BIGSERIAL PRIMARY KEY,
    tenant_id               BIGINT          NOT NULL,
    obra_id                 BIGINT          NOT NULL,
    proveedor               VARCHAR(200)    NOT NULL,
    concepto                VARCHAR(300)    NOT NULL,
    monto                   NUMERIC(18,2)   NOT NULL,
    fecha_comprobante       DATE            NOT NULL,
    estado_validacion       VARCHAR(20)     NOT NULL DEFAULT 'PENDIENTE',
    pdf_factura_url         VARCHAR(500),
    cargado_por             BIGINT,
    validado_por            BIGINT,
    created_at              TIMESTAMP       NOT NULL DEFAULT now(),
    updated_at              TIMESTAMP       NOT NULL DEFAULT now(),
    CONSTRAINT fk_gasto_tenant FOREIGN KEY (tenant_id) REFERENCES tenants (id),
    CONSTRAINT fk_gasto_obra FOREIGN KEY (obra_id) REFERENCES obras (id)
);
CREATE INDEX IF NOT EXISTS idx_gastos_tenant ON gastos (tenant_id);
CREATE INDEX IF NOT EXISTS idx_gastos_obra ON gastos (obra_id);

CREATE TABLE IF NOT EXISTS historial_modificacion_gasto (
    id                  BIGSERIAL PRIMARY KEY,
    tenant_id           BIGINT          NOT NULL,
    gasto_id            BIGINT          NOT NULL,
    usuario_id          BIGINT          NOT NULL,
    monto_anterior      NUMERIC(18,2)   NOT NULL,
    monto_nuevo         NUMERIC(18,2)   NOT NULL,
    motivo              VARCHAR(500),
    created_at          TIMESTAMP       NOT NULL DEFAULT now(),
    updated_at          TIMESTAMP       NOT NULL DEFAULT now(),
    CONSTRAINT fk_historial_tenant FOREIGN KEY (tenant_id) REFERENCES tenants (id),
    CONSTRAINT fk_historial_gasto FOREIGN KEY (gasto_id) REFERENCES gastos (id)
);
CREATE INDEX IF NOT EXISTS idx_historial_gasto ON historial_modificacion_gasto (gasto_id);

CREATE TABLE IF NOT EXISTS materiales (
    id              BIGSERIAL PRIMARY KEY,
    tenant_id       BIGINT          NOT NULL,
    nombre          VARCHAR(200)    NOT NULL,
    categoria       VARCHAR(100),
    unidad_medida   VARCHAR(30)     NOT NULL,
    activo          BOOLEAN         NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP       NOT NULL DEFAULT now(),
    updated_at      TIMESTAMP       NOT NULL DEFAULT now(),
    CONSTRAINT fk_material_tenant FOREIGN KEY (tenant_id) REFERENCES tenants (id)
);
CREATE INDEX IF NOT EXISTS idx_materiales_tenant ON materiales (tenant_id);

CREATE TABLE IF NOT EXISTS stock_material (
    id                  BIGSERIAL PRIMARY KEY,
    tenant_id           BIGINT          NOT NULL,
    obra_id             BIGINT          NOT NULL,
    material_id         BIGINT          NOT NULL,
    cantidad_actual     NUMERIC(18,3)   NOT NULL DEFAULT 0,
    cantidad_minima     NUMERIC(18,3)   NOT NULL DEFAULT 0,
    created_at          TIMESTAMP       NOT NULL DEFAULT now(),
    updated_at          TIMESTAMP       NOT NULL DEFAULT now(),
    CONSTRAINT uk_stock_obra_material UNIQUE (obra_id, material_id),
    CONSTRAINT fk_stock_tenant FOREIGN KEY (tenant_id) REFERENCES tenants (id),
    CONSTRAINT fk_stock_obra FOREIGN KEY (obra_id) REFERENCES obras (id),
    CONSTRAINT fk_stock_material FOREIGN KEY (material_id) REFERENCES materiales (id)
);
CREATE INDEX IF NOT EXISTS idx_stock_tenant ON stock_material (tenant_id);
CREATE INDEX IF NOT EXISTS idx_stock_obra ON stock_material (obra_id);

CREATE TABLE IF NOT EXISTS movimiento_stock (
    id                  BIGSERIAL PRIMARY KEY,
    tenant_id           BIGINT          NOT NULL,
    obra_id             BIGINT          NOT NULL,
    material_id         BIGINT          NOT NULL,
    tipo                VARCHAR(20)     NOT NULL,
    cantidad            NUMERIC(18,3)   NOT NULL,
    registrado_por      BIGINT,
    observacion         VARCHAR(300),
    created_at          TIMESTAMP       NOT NULL DEFAULT now(),
    updated_at          TIMESTAMP       NOT NULL DEFAULT now(),
    CONSTRAINT fk_movimiento_tenant FOREIGN KEY (tenant_id) REFERENCES tenants (id),
    CONSTRAINT fk_movimiento_obra FOREIGN KEY (obra_id) REFERENCES obras (id),
    CONSTRAINT fk_movimiento_material FOREIGN KEY (material_id) REFERENCES materiales (id)
);
CREATE INDEX IF NOT EXISTS idx_movimiento_tenant ON movimiento_stock (tenant_id);

CREATE TABLE IF NOT EXISTS parte_diario (
    id                      BIGSERIAL PRIMARY KEY,
    tenant_id               BIGINT          NOT NULL,
    obra_id                 BIGINT          NOT NULL,
    fecha                   DATE            NOT NULL,
    horas_trabajadas        NUMERIC(6,2)    NOT NULL,
    tareas_realizadas       VARCHAR(2000),
    material_consumido      VARCHAR(2000),
    creado_por              BIGINT,
    created_at              TIMESTAMP       NOT NULL DEFAULT now(),
    updated_at              TIMESTAMP       NOT NULL DEFAULT now(),
    CONSTRAINT fk_parte_tenant FOREIGN KEY (tenant_id) REFERENCES tenants (id),
    CONSTRAINT fk_parte_obra FOREIGN KEY (obra_id) REFERENCES obras (id)
);
CREATE INDEX IF NOT EXISTS idx_parte_tenant ON parte_diario (tenant_id);
CREATE INDEX IF NOT EXISTS idx_parte_obra ON parte_diario (obra_id);

CREATE TABLE IF NOT EXISTS parte_diario_material (
    id                  BIGSERIAL PRIMARY KEY,
    tenant_id           BIGINT          NOT NULL,
    parte_diario_id     BIGINT          NOT NULL,
    material_id         BIGINT          NOT NULL,
    cantidad             NUMERIC(18,3)  NOT NULL,
    created_at          TIMESTAMP       NOT NULL DEFAULT now(),
    updated_at          TIMESTAMP       NOT NULL DEFAULT now(),
    CONSTRAINT fk_pdm_tenant FOREIGN KEY (tenant_id) REFERENCES tenants (id),
    CONSTRAINT fk_pdm_parte FOREIGN KEY (parte_diario_id) REFERENCES parte_diario (id),
    CONSTRAINT fk_pdm_material FOREIGN KEY (material_id) REFERENCES materiales (id)
);
CREATE INDEX IF NOT EXISTS idx_pdm_parte ON parte_diario_material (parte_diario_id);

CREATE TABLE IF NOT EXISTS personal_campo (
    id              BIGSERIAL PRIMARY KEY,
    tenant_id       BIGINT          NOT NULL,
    nombre          VARCHAR(150)    NOT NULL,
    apellido        VARCHAR(150)    NOT NULL,
    dni             VARCHAR(30)     NOT NULL,
    categoria       VARCHAR(100),
    created_at      TIMESTAMP       NOT NULL DEFAULT now(),
    updated_at      TIMESTAMP       NOT NULL DEFAULT now(),
    CONSTRAINT uk_personal_dni_tenant UNIQUE (dni, tenant_id),
    CONSTRAINT fk_personal_tenant FOREIGN KEY (tenant_id) REFERENCES tenants (id)
);
CREATE INDEX IF NOT EXISTS idx_personal_tenant ON personal_campo (tenant_id);

CREATE TABLE IF NOT EXISTS actividad_obra (
    id              BIGSERIAL PRIMARY KEY,
    tenant_id       BIGINT          NOT NULL,
    nombre          VARCHAR(200)    NOT NULL,
    unidad_medida   VARCHAR(30)     NOT NULL,
    created_at      TIMESTAMP       NOT NULL DEFAULT now(),
    updated_at      TIMESTAMP       NOT NULL DEFAULT now(),
    CONSTRAINT fk_actividad_tenant FOREIGN KEY (tenant_id) REFERENCES tenants (id)
);
CREATE INDEX IF NOT EXISTS idx_actividad_tenant ON actividad_obra (tenant_id);

CREATE TABLE IF NOT EXISTS documentos (
    id              BIGSERIAL PRIMARY KEY,
    tenant_id       BIGINT          NOT NULL,
    gasto_id        BIGINT,
    nombre_archivo  VARCHAR(300)    NOT NULL,
    url             VARCHAR(1000)   NOT NULL,
    fecha_carga     TIMESTAMP       NOT NULL DEFAULT now(),
    created_at      TIMESTAMP       NOT NULL DEFAULT now(),
    updated_at      TIMESTAMP       NOT NULL DEFAULT now(),
    CONSTRAINT fk_documento_tenant FOREIGN KEY (tenant_id) REFERENCES tenants (id),
    CONSTRAINT fk_documento_gasto FOREIGN KEY (gasto_id) REFERENCES gastos (id)
);
CREATE INDEX IF NOT EXISTS idx_documentos_tenant ON documentos (tenant_id);

CREATE TABLE IF NOT EXISTS refresh_tokens (
    id                  BIGSERIAL PRIMARY KEY,
    tenant_id           BIGINT          NOT NULL,
    usuario_id          BIGINT          NOT NULL,
    token               VARCHAR(500)    NOT NULL UNIQUE,
    fecha_expiracion    TIMESTAMP       NOT NULL,
    revocado            BOOLEAN         NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMP       NOT NULL DEFAULT now(),
    updated_at          TIMESTAMP       NOT NULL DEFAULT now(),
    CONSTRAINT fk_refresh_tenant FOREIGN KEY (tenant_id) REFERENCES tenants (id),
    CONSTRAINT fk_refresh_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
);
CREATE INDEX IF NOT EXISTS idx_refresh_usuario ON refresh_tokens (usuario_id);

-- Registro de seguridad: ingresos, ingresos fallidos, accesos denegados y errores.
-- tenant_id puede quedar vacio cuando el evento ocurre sin sesion (pedido sin token).
CREATE TABLE IF NOT EXISTS log_seguridad (
    id          BIGSERIAL PRIMARY KEY,
    tenant_id   BIGINT,
    fecha       TIMESTAMP       NOT NULL DEFAULT now(),
    tipo        VARCHAR(30)     NOT NULL,
    usuario_id  BIGINT,
    email       VARCHAR(150),
    ip          VARCHAR(64),
    metodo      VARCHAR(10),
    ruta        VARCHAR(300),
    detalle     VARCHAR(1000)
);
CREATE INDEX IF NOT EXISTS idx_log_seguridad_tenant_fecha ON log_seguridad (tenant_id, fecha);
CREATE INDEX IF NOT EXISTS idx_log_seguridad_fecha ON log_seguridad (fecha);
