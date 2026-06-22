package com.maintainiq.controller;

import com.maintainiq.model.User;
import com.maintainiq.model.dto.PMScheduleRequest;
import com.maintainiq.model.dto.PMScheduleResponse;
import com.maintainiq.service.PMScheduleService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/v1/pm-schedules")
public class PMScheduleController {

    private final PMScheduleService pmScheduleService;

    public PMScheduleController(PMScheduleService pmScheduleService) {
        this.pmScheduleService = pmScheduleService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PMScheduleResponse> createPMSchedule(@Valid @RequestBody PMScheduleRequest request,
                                                               @AuthenticationPrincipal User user) {
        PMScheduleResponse response = pmScheduleService.createPMSchedule(request, user.getId());
        return ResponseEntity.created(URI.create("/api/v1/pm-schedules/" + response.id())).body(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PMScheduleResponse> updatePMSchedule(@PathVariable Long id,
                                                               @Valid @RequestBody PMScheduleRequest request,
                                                               @AuthenticationPrincipal User user) {
        PMScheduleResponse response = pmScheduleService.updatePMSchedule(id, request, user.getId());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<PMScheduleResponse> getPMSchedule(@PathVariable Long id) {
        PMScheduleResponse response = pmScheduleService.getPMSchedule(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<List<PMScheduleResponse>> listPMSchedules() {
        List<PMScheduleResponse> responses = pmScheduleService.listPMSchedules();
        return ResponseEntity.ok(responses);
    }
}
