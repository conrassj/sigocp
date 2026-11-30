package com.sigocp.service;

import com.sigocp.dto.request.LoginRequest;
import com.sigocp.dto.request.RefreshTokenRequest;
import com.sigocp.dto.request.RegisterRequest;
import com.sigocp.dto.response.JwtResponse;

public interface AuthService {
    JwtResponse register(RegisterRequest request);
    JwtResponse login(LoginRequest request);
    JwtResponse refresh(RefreshTokenRequest request);
}
