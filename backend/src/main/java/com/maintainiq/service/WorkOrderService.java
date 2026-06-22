package com.maintainiq.service;

import com.maintainiq.exception.ConflictException;
import com.maintainiq.exception.ResourceNotFoundException;
import com.maintainiq.exception.ValidationException;
import com.maintainiq.model.Asset;
import com.maintainiq.model.Location;
import com.maintainiq.model.WorkOrder;
import com.maintainiq.model.dto.WorkOrderPatchRequest;
import com.maintainiq.model.dto.WorkOrderRequest;
import com.maintainiq.model.dto.WorkOrderResponse;
import com.maintainiq.repository.AssetRepository;
import com.maintainiq.repository.LocationRepository;
import com.maintainiq.repository.WorkOrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class WorkOrderService {

    private final WorkOrderRepository workOrderRepository;
    private final AssetRepository assetRepository;
    private final LocationRepository locationRepository;
    private final AdminAuditService adminAuditService;

    public WorkOrderService(WorkOrderRepository workOrderRepository,
                            AssetRepository assetRepository,
                            LocationRepository locationRepository,
                            AdminAuditService adminAuditService) {
        this.workOrderRepository = workOrderRepository;
        this.assetRepository = assetRepository;
        this.locationRepository = locationRepository;
        this.adminAuditService = adminAuditService;
    }

    @Transactional
    public WorkOrderResponse submitWorkOrder(WorkOrderRequest request, Long requesterId) {
        WorkOrder workOrder = new WorkOrder(request.urgency(), request.description(), requesterId);
        workOrder.setCategory(request.category());
        workOrder.setStatus("OPEN");

        if (request.locationId() != null) {
            Location location = locationRepository.findById(request.locationId())
                    .orElseThrow(() -> new ResourceNotFoundException("Location", request.locationId()));
            workOrder.setLocation(location);
        }

        if (request.assetId() != null) {
            Asset asset = assetRepository.findById(request.assetId())
                    .orElseThrow(() -> new ResourceNotFoundException("Asset", request.assetId()));
            workOrder.setAsset(asset);
        }

        workOrder.setSlaDueDate(calculateSlaDueDate(request.urgency()));

        WorkOrder saved = workOrderRepository.save(workOrder);

        adminAuditService.logAction(requesterId, "CREATE_WORK_ORDER", "WorkOrder", saved.getId(),
                Map.of("urgency", saved.getUrgency(), "status", saved.getStatus()));

        return WorkOrderResponse.fromEntity(saved);
    }

    @Transactional
    public WorkOrderResponse updateWorkOrder(Long id, WorkOrderPatchRequest request) {
        WorkOrder workOrder = workOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("WorkOrder", id));

        if (workOrder.getVersion() != request.version()) {
            throw new ConflictException("Work order has been modified by another user. Expected version "
                    + request.version() + " but found " + workOrder.getVersion());
        }

        String currentStatus = workOrder.getStatus();
        String requestedStatus = request.status();

        if (requestedStatus != null && !requestedStatus.equals(currentStatus)) {
            validateStatusTransition(workOrder, requestedStatus, request);
            workOrder.setStatus(requestedStatus);

            if ("CLOSED".equals(requestedStatus)) {
                workOrder.setClosedAt(LocalDateTime.now());
            }

            if ("OPEN".equals(requestedStatus) && "CLOSED".equals(currentStatus)) {
                workOrder.setClosedAt(null);
                workOrder.setEscalationReason(request.reopenReason());
            }
        }

        if (request.assignedTo() != null) {
            workOrder.setAssignedTo(request.assignedTo());
            if ("OPEN".equals(workOrder.getStatus())) {
                workOrder.setStatus("ASSIGNED");
            }
        }

        if (request.priority() != null) {
            workOrder.setPriority(request.priority());
        }

        if (request.urgency() != null) {
            workOrder.setUrgency(request.urgency());
        }

        WorkOrder saved = workOrderRepository.save(workOrder);

        adminAuditService.logAction(null, "UPDATE_WORK_ORDER", "WorkOrder", saved.getId(),
                Map.of("status", saved.getStatus(), "version", String.valueOf(saved.getVersion())));

        return WorkOrderResponse.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public WorkOrderResponse getWorkOrder(Long id) {
        WorkOrder workOrder = workOrderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("WorkOrder", id));
        return WorkOrderResponse.fromEntity(workOrder);
    }

    @Transactional(readOnly = true)
    public List<WorkOrderResponse> listWorkOrders(String status, Long assignedTo) {
        List<WorkOrder> workOrders;

        if (status != null && assignedTo != null) {
            workOrders = workOrderRepository.findByStatus(status).stream()
                    .filter(wo -> assignedTo.equals(wo.getAssignedTo()))
                    .toList();
        } else if (status != null) {
            workOrders = workOrderRepository.findByStatus(status);
        } else if (assignedTo != null) {
            workOrders = workOrderRepository.findByAssignedTo(assignedTo);
        } else {
            workOrders = workOrderRepository.findAll();
        }

        return workOrders.stream()
                .map(WorkOrderResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<WorkOrderResponse> listAllWorkOrders() {
        return workOrderRepository.findAll().stream()
                .map(WorkOrderResponse::fromEntity)
                .toList();
    }

    private LocalDateTime calculateSlaDueDate(String urgency) {
        LocalDateTime now = LocalDateTime.now();
        return switch (urgency.toUpperCase()) {
            case "CRITICAL" -> now.plusHours(4);
            case "HIGH" -> now.plusHours(24);
            case "MEDIUM" -> now.plusHours(72);
            case "LOW" -> now.plusHours(168);
            default -> now.plusHours(168);
        };
    }

    private void validateStatusTransition(WorkOrder workOrder, String newStatus, WorkOrderPatchRequest request) {
        String currentStatus = workOrder.getStatus();

        switch (newStatus) {
            case "ASSIGNED" -> {
                if (!"OPEN".equals(currentStatus)) {
                    throw new ValidationException("Cannot transition from " + currentStatus + " to ASSIGNED");
                }
            }
            case "IN_PROGRESS" -> {
                if (!"ASSIGNED".equals(currentStatus)) {
                    throw new ValidationException("Cannot transition from " + currentStatus + " to IN_PROGRESS");
                }
            }
            case "PAUSED" -> {
                // any status can transition to PAUSED
            }
            case "CLOSED" -> {
                if ("CLOSED".equals(currentStatus)) {
                    throw new ValidationException("Work order is already closed");
                }
                if (request.completionNotes() == null || request.completionNotes().isBlank()) {
                    throw new ValidationException("Completion notes are required when closing a work order");
                }
            }
            case "OPEN" -> {
                if (!"CLOSED".equals(currentStatus)) {
                    throw new ValidationException("Can only reopen a CLOSED work order");
                }
                if (request.reopenReason() == null || request.reopenReason().isBlank()) {
                    throw new ValidationException("Reopen reason is required when reopening a work order");
                }
            }
            default -> throw new ValidationException("Invalid status: " + newStatus);
        }
    }
}
