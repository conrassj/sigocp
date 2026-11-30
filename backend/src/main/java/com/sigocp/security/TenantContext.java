package com.sigocp.security;

/**
 * Contenedor ThreadLocal que mantiene el contexto de tenant y usuario
 * actual durante el procesamiento de cada request HTTP.
 * Es poblado por {@link JwtAuthenticationFilter} a partir del JWT y
 * es utilizado por los Services para filtrar automaticamente todas
 * las consultas por tenant_id, garantizando el aislamiento de datos.
 */
public final class TenantContext {

    private static final ThreadLocal<Long> CURRENT_TENANT = new ThreadLocal<>();
    private static final ThreadLocal<Long> CURRENT_USER = new ThreadLocal<>();
    private static final ThreadLocal<String> CURRENT_ROLE = new ThreadLocal<>();

    private TenantContext() {
    }

    public static void setTenantId(Long tenantId) {
        CURRENT_TENANT.set(tenantId);
    }

    public static Long getTenantId() {
        return CURRENT_TENANT.get();
    }

    public static void setUserId(Long userId) {
        CURRENT_USER.set(userId);
    }

    public static Long getUserId() {
        return CURRENT_USER.get();
    }

    public static void setRole(String role) {
        CURRENT_ROLE.set(role);
    }

    public static String getRole() {
        return CURRENT_ROLE.get();
    }

    /**
     * Debe invocarse siempre al finalizar el request (idealmente en un
     * finally del filtro) para evitar fugas de contexto entre threads
     * reutilizados por el pool del servidor.
     */
    public static void clear() {
        CURRENT_TENANT.remove();
        CURRENT_USER.remove();
        CURRENT_ROLE.remove();
    }
}
