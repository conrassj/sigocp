package com.sigocp.service;

import com.sigocp.dto.request.PersonalCampoRequest;
import com.sigocp.dto.response.PersonalCampoResponse;

import java.util.List;

public interface PersonalCampoService {
    PersonalCampoResponse crear(PersonalCampoRequest request);
    List<PersonalCampoResponse> listar();
    PersonalCampoResponse actualizar(Long id, PersonalCampoRequest request);
}
