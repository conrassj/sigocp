package com.sigocp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JwtResponse {
    @Builder.Default
    private String tipo = "Bearer";
    private String accessToken;
    private String refreshToken;
    private Long userId;
    private Long tenantId;
    private String rol;
    private String email;
    private boolean requiereSms;
}
