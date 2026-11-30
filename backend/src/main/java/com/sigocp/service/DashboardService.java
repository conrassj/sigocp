package com.sigocp.service;

import com.sigocp.dto.response.DashboardResponse;

public interface DashboardService {
    DashboardResponse obtenerDashboard(Long obraId);
}
