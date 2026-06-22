package com.maintainiq.controller;

import com.maintainiq.model.User;
import com.maintainiq.model.dto.ReportExportRequest;
import com.maintainiq.model.dto.ReportExportResponse;
import com.maintainiq.service.ReportingService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/reports")
public class ReportController {

    private final ReportingService reportingService;

    public ReportController(ReportingService reportingService) {
        this.reportingService = reportingService;
    }

    @GetMapping("/backlog")
    public ResponseEntity<Map<String, Long>> getBacklogReport() {
        Map<String, Long> report = reportingService.getBacklogReport();
        return ResponseEntity.ok(report);
    }

    @GetMapping("/completion-time")
    public ResponseEntity<Map<String, Object>> getCompletionTimeReport() {
        Map<String, Object> report = reportingService.getCompletionTimeReport();
        return ResponseEntity.ok(report);
    }

    @GetMapping("/repeat-assets")
    public ResponseEntity<List<Map<String, Object>>> getRepeatAssetsReport() {
        List<Map<String, Object>> report = reportingService.getRepeatAssetsReport();
        return ResponseEntity.ok(report);
    }

    @GetMapping("/parts-cost")
    public ResponseEntity<Map<String, Object>> getPartsCostReport() {
        Map<String, Object> report = reportingService.getPartsCostReport();
        return ResponseEntity.ok(report);
    }

    @GetMapping("/pm-compliance")
    public ResponseEntity<Map<String, Object>> getPMComplianceReport() {
        Map<String, Object> report = reportingService.getPMComplianceReport();
        return ResponseEntity.ok(report);
    }

    @PostMapping("/export")
    public ResponseEntity<ReportExportResponse> exportReport(
            @Valid @RequestBody ReportExportRequest request,
            @AuthenticationPrincipal User user) {
        ReportExportResponse response = reportingService.exportReport(request, user.getId());
        URI location = URI.create("/api/v1/reports/exports/" + response.id());
        return ResponseEntity.created(location).body(response);
    }
}
