package com.sigocp.enums;

/**
 * Tipos de evento que se guardan en el registro de seguridad (log_seguridad).
 */
public enum TipoEventoSeguridad {
    /** Ingreso correcto al sistema. */
    LOGIN_EXITOSO,
    /** Ingreso rechazado: usuario inexistente, contrasena incorrecta, usuario inactivo o codigo SMS invalido. */
    LOGIN_FALLIDO,
    /** Pedido a un recurso protegido sin sesion valida (sin token o con token invalido). */
    NO_AUTENTICADO,
    /** Usuario autenticado que intento una accion que su rol no permite. */
    ACCESO_DENEGADO,
    /** Fallo controlado en un proceso importante (almacenar documentos, enviar correos). */
    ERROR_PROCESO,
    /** Error no controlado del servidor (respuesta 500). */
    ERROR_INTERNO
}
