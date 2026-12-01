package com.sigocp.service.impl;

import com.sigocp.dto.response.DocumentoResponse;
import com.sigocp.entity.Documento;
import com.sigocp.entity.Gasto;
import com.sigocp.exception.BadRequestException;
import com.sigocp.exception.ResourceNotFoundException;
import com.sigocp.mapper.DocumentoMapper;
import com.sigocp.repository.DocumentoRepository;
import com.sigocp.repository.GastoRepository;
import com.sigocp.security.TenantContext;
import com.sigocp.service.DocumentoService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

/**
 * Almacena los documentos (facturas / documentacion) actualmente en
 * disco local bajo ./uploads. Preparado para reemplazar la
 * implementacion por un cliente de AWS S3 (ver metodo subirArchivo):
 * bastaria con sustituir el guardado local por un
 * S3Client.putObject(...) y devolver la URL publica/firmada de S3.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class DocumentoServiceImpl implements DocumentoService {

    private static final String UPLOAD_DIR = "uploads";

    private final com.sigocp.service.ObraAccess access;
    private final DocumentoRepository documentoRepository;
    private final GastoRepository gastoRepository;
    private final com.sigocp.service.LogSeguridadService logSeguridad;

    @Override
    @Transactional
    public DocumentoResponse subir(Long gastoId, MultipartFile archivo) {
        Long tenantId = TenantContext.getTenantId();

        if (archivo == null || archivo.isEmpty()) {
            throw new BadRequestException("Debe adjuntar un archivo");
        }

        if(gastoId==null)throw new BadRequestException("Seleccione el gasto asociado");
        Gasto gasto = null;
        if (gastoId != null) {
            gasto = gastoRepository.findByIdAndTenantId(gastoId, tenantId)
                    .orElseThrow(() -> new ResourceNotFoundException("Gasto no encontrado con id: " + gastoId));
        }

        if(archivo.getSize()>10*1024*1024)throw new BadRequestException("PDF demasiado grande (maximo 10 MB)");
        try { if(!new String(archivo.getInputStream().readNBytes(5),java.nio.charset.StandardCharsets.US_ASCII).equals("%PDF-"))throw new BadRequestException("Adjunte un PDF valido"); }catch(IOException ex){throw new BadRequestException("No se pudo leer el PDF");}
        if(gasto!=null)access.writable(gasto.getObraId());
        if(archivo.getOriginalFilename()==null || !archivo.getOriginalFilename().toLowerCase().endsWith(".pdf"))throw new BadRequestException("La factura debe tener extensión PDF");
        String url = guardarArchivoLocal(tenantId, archivo);

        Documento documento = Documento.builder()
                .gastoId(gasto != null ? gasto.getId() : null)
                .nombreArchivo(archivo.getOriginalFilename())
                .url(url)
                .build();
        documento.setTenantId(tenantId);

        documento = documentoRepository.save(documento);
        if(gasto!=null){gasto.setPdfFacturaUrl("/api/documentos/"+documento.getId()+"/archivo");gastoRepository.save(gasto);}
        return DocumentoMapper.toResponse(documento);
    }

    @Override
    public DocumentoResponse obtenerPorId(Long id) {
        Documento documento = documentoRepository.findByIdAndTenantId(id, TenantContext.getTenantId())
                .orElseThrow(() -> new ResourceNotFoundException("Documento no encontrado con id: " + id));
        access.check(gastoRepository.findByIdAndTenantId(documento.getGastoId(),TenantContext.getTenantId()).orElseThrow().getObraId());
        return DocumentoMapper.toResponse(documento);
    }

    private String guardarArchivoLocal(Long tenantId, MultipartFile archivo) {
        try {
            Path dir = Paths.get(UPLOAD_DIR, "tenant-" + tenantId);
            Files.createDirectories(dir);

            String nombreUnico = UUID.randomUUID() + ".pdf";
            Path destino = dir.resolve(nombreUnico);
            byte[] original=archivo.getBytes();
            try(var pdf=org.apache.pdfbox.Loader.loadPDF(original)) {
                if(pdf.isEncrypted() || pdf.getNumberOfPages()==0)throw new BadRequestException("PDF vacío o protegido");
                for(var page:pdf.getPages())page.getResources();
                var optimized=new java.io.ByteArrayOutputStream();
                // Preserve signed originals; otherwise lossless object-stream compression.
                if(pdf.getSignatureDictionaries().isEmpty())pdf.save(optimized);
                byte[] result=optimized.toByteArray();
                Files.write(destino,result.length>0&&result.length<original.length?result:original);
            } catch(IOException ex){throw new BadRequestException("El PDF está dañado o no puede leerse");}

            return destino.toString().replace("\\", "/");
        } catch (IOException ex) {
            log.error("Error al almacenar el documento", ex);
            logSeguridad.registrar(com.sigocp.enums.TipoEventoSeguridad.ERROR_PROCESO,
                    "No se pudo almacenar un documento: " + ex.getMessage());
            throw new BadRequestException("No fue posible almacenar el archivo");
        }
    }
}
