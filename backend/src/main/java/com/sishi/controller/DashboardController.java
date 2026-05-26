package com.sishi.controller;

import com.sishi.dto.DashboardDto;
import com.sishi.service.DashboardService;
import com.sishi.util.AuthHelper;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping
    public DashboardDto stats(@RequestParam(required = false) String fecha) {
        LocalDate dia = (fecha != null && !fecha.isBlank())
            ? LocalDate.parse(fecha)
            : LocalDate.now();
        return dashboardService.stats(AuthHelper.currentUser(), dia);
    }
}
