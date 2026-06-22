package com.maintainiq.controller;

import com.maintainiq.model.SlaEscalation;
import com.maintainiq.model.User;
import com.maintainiq.model.dto.SlaStatusResponse;
import com.maintainiq.service.SLAService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class SlaController {

    private final SLAService slaService;

    public SlaController(SLAService slaService) {
        this.slaService = slaService;
    }

    @GetMapping("/work-orders/{id}/sla")
    public ResponseEntity<SlaStatusResponse> getSlaStatus(@PathVariable Long id) {
        SlaStatusResponse response = slaService.getSLAStatus(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/sla/escalations")
    public ResponseEntity<List<SlaEscalation>> getManagerReviewQueue() {
        List<SlaEscalation> escalations = slaService.getManagerReviewQueue();
        return ResponseEntity.ok(escalations);
    }

    @PostMapping("/sla/escalations/{id}/resolve")
    public ResponseEntity<Void> resolveEscalation(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {
        slaService.resolveEscalation(id, user.getId());
        return ResponseEntity.ok().build();
    }
}
