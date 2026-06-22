package com.maintainiq.controller;

import com.maintainiq.model.User;
import com.maintainiq.model.dto.WorkOrderPatchRequest;
import com.maintainiq.model.dto.WorkOrderRequest;
import com.maintainiq.model.dto.WorkOrderResponse;
import com.maintainiq.model.dto.WorkOrderUpdateRequest;
import com.maintainiq.model.dto.WorkOrderUpdateResponse;
import com.maintainiq.service.TechnicianUpdateService;
import com.maintainiq.service.WorkOrderService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/v1/work-orders")
public class WorkOrderController {

    private final WorkOrderService workOrderService;
    private final TechnicianUpdateService technicianUpdateService;

    public WorkOrderController(WorkOrderService workOrderService,
                               TechnicianUpdateService technicianUpdateService) {
        this.workOrderService = workOrderService;
        this.technicianUpdateService = technicianUpdateService;
    }

    @PostMapping
    public ResponseEntity<WorkOrderResponse> createWorkOrder(
            @Valid @RequestBody WorkOrderRequest request,
            @AuthenticationPrincipal User user) {
        WorkOrderResponse response = workOrderService.submitWorkOrder(request, user.getId());
        URI location = URI.create("/api/v1/work-orders/" + response.id());
        return ResponseEntity.created(location).body(response);
    }

    @PatchMapping("/{id}")
    public ResponseEntity<WorkOrderResponse> updateWorkOrder(
            @PathVariable Long id,
            @Valid @RequestBody WorkOrderPatchRequest request) {
        WorkOrderResponse response = workOrderService.updateWorkOrder(id, request);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<List<WorkOrderResponse>> listWorkOrders(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long assignedTo) {
        List<WorkOrderResponse> responses = workOrderService.listWorkOrders(status, assignedTo);
        return ResponseEntity.ok(responses);
    }

    @GetMapping("/{id}")
    public ResponseEntity<WorkOrderResponse> getWorkOrder(@PathVariable Long id) {
        WorkOrderResponse response = workOrderService.getWorkOrder(id);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/updates")
    public ResponseEntity<WorkOrderUpdateResponse> createUpdate(
            @PathVariable Long id,
            @Valid @RequestBody WorkOrderUpdateRequest request,
            @AuthenticationPrincipal User user) {
        WorkOrderUpdateResponse response = technicianUpdateService.saveUpdate(id, request, user.getId());
        URI location = URI.create("/api/v1/work-orders/" + id + "/updates/" + response.id());
        return ResponseEntity.created(location).body(response);
    }

    @GetMapping("/{id}/updates")
    public ResponseEntity<List<WorkOrderUpdateResponse>> getUpdates(@PathVariable Long id) {
        List<WorkOrderUpdateResponse> responses = technicianUpdateService.getUpdates(id);
        return ResponseEntity.ok(responses);
    }
}
