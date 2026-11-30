-- =========================================================
-- SIGOCP - Datos iniciales (seed) para PostgreSQL
-- La contrasena de todos los usuarios de ejemplo es: Admin123!
-- (hash BCrypt generado previamente, compatible con BCryptPasswordEncoder)
-- =========================================================

INSERT INTO tenants (id, nombre_empresa, identificador_fiscal, tipo_plan, estado_pago, creado_en, updated_at)
VALUES (1, 'Constructora Demo S.A.', '30-12345678-9', 'PROFESIONAL', 'AL_DIA', now(), now())
ON CONFLICT (id) DO NOTHING;

SELECT setval('tenants_id_seq', (SELECT MAX(id) FROM tenants));

-- Password: Admin123!
INSERT INTO usuarios (id, tenant_id, nombre, email, password_hash, rol, activo, created_at, updated_at)
VALUES (1, 1, 'Administrador Demo', 'admin@demo.com',
        '$2b$10$wbwpwwB.5FCSmXmNb6PYLOsmzahSsSiHBjZmPQ2BVBFTNs8AtyBHi',
        'ADMIN_TENANT', TRUE, now(), now())
ON CONFLICT (id) DO NOTHING;

SELECT setval('usuarios_id_seq', (SELECT MAX(id) FROM usuarios));

INSERT INTO obras (id, tenant_id, nombre_proyecto, ubicacion, presupuesto_inicial, estado, fecha_inicio, creado_por, created_at, updated_at)
VALUES (1, 1, 'Edificio Torre Norte', 'Av. Siempre Viva 123, Buenos Aires', 5000000.00, 'INICIADA', CURRENT_DATE, 1, now(), now())
ON CONFLICT (id) DO NOTHING;

SELECT setval('obras_id_seq', (SELECT MAX(id) FROM obras));

INSERT INTO materiales (id, tenant_id, nombre, categoria, unidad_medida, activo, created_at, updated_at)
VALUES
    (1, 1, 'Cemento Portland', 'Aglomerantes', 'bolsa', TRUE, now(), now()),
    (2, 1, 'Arena fina', 'Aridos', 'm3', TRUE, now(), now()),
    (3, 1, 'Hierro 8mm', 'Hierros', 'kg', TRUE, now(), now())
ON CONFLICT (id) DO NOTHING;

SELECT setval('materiales_id_seq', (SELECT MAX(id) FROM materiales));

INSERT INTO stock_material (id, tenant_id, obra_id, material_id, cantidad_actual, cantidad_minima, created_at, updated_at)
VALUES
    (1, 1, 1, 1, 100.000, 20.000, now(), now()),
    (2, 1, 1, 2, 15.000, 10.000, now(), now()),
    (3, 1, 1, 3, 500.000, 100.000, now(), now())
ON CONFLICT (id) DO NOTHING;

SELECT setval('stock_material_id_seq', (SELECT MAX(id) FROM stock_material));

INSERT INTO actividad_obra (id, tenant_id, nombre, unidad_medida, created_at, updated_at)
VALUES
    (1, 1, 'Excavacion de fundaciones', 'm3', now(), now()),
    (2, 1, 'Hormigonado de columnas', 'm3', now(), now())
ON CONFLICT (id) DO NOTHING;

SELECT setval('actividad_obra_id_seq', (SELECT MAX(id) FROM actividad_obra));

INSERT INTO personal_campo (id, tenant_id, nombre, apellido, dni, categoria, created_at, updated_at)
VALUES (1, 1, 'Juan', 'Perez', '30111222', 'Oficial Albanil', now(), now())
ON CONFLICT (id) DO NOTHING;

SELECT setval('personal_campo_id_seq', (SELECT MAX(id) FROM personal_campo));
