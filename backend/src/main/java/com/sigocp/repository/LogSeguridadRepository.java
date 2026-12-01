package com.sigocp.repository;

import com.sigocp.entity.LogSeguridad;
import com.sigocp.enums.TipoEventoSeguridad;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface LogSeguridadRepository extends JpaRepository<LogSeguridad, Long> {

    /** Eventos de una empresa desde una fecha, del mas reciente al mas antiguo; tipo es opcional. */
    @Query("select l from LogSeguridad l where l.tenantId = :tenantId and l.fecha >= :desde "
            + "and (:tipo is null or l.tipo = :tipo) order by l.fecha desc, l.id desc")
    List<LogSeguridad> buscar(@Param("tenantId") Long tenantId,
                              @Param("tipo") TipoEventoSeguridad tipo,
                              @Param("desde") LocalDateTime desde,
                              Pageable pageable);

    @Modifying
    @Query("delete from LogSeguridad l where l.fecha < :limite")
    int eliminarAnterioresA(@Param("limite") LocalDateTime limite);
}
