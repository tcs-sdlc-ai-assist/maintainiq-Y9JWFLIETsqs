package com.maintainiq.model.dto;

import com.maintainiq.model.WorkOrder;

import java.time.LocalDateTime;

public record WorkOrderResponse(
        Long id,
        Long locationId,
        String locationName,
        Long assetId,
        String assetName,
        String category,
        String urgency,
        String description,
        String status,
        Long assignedTo,
        int priority,
        Long requesterId,
        LocalDateTime slaDueDate,
        LocalDateTime closedAt,
        String escalationReason,
        int version,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {

    public static WorkOrderResponse fromEntity(WorkOrder wo) {
        Long locationId = null;
        String locationName = null;
        if (wo.getLocation() != null) {
            locationId = wo.getLocation().getId();
            locationName = wo.getLocation().getName();
        }

        Long assetId = null;
        String assetName = null;
        if (wo.getAsset() != null) {
            assetId = wo.getAsset().getId();
            assetName = wo.getAsset().getName();
        }

        return new WorkOrderResponse(
                wo.getId(),
                locationId,
                locationName,
                assetId,
                assetName,
                wo.getCategory(),
                wo.getUrgency(),
                wo.getDescription(),
                wo.getStatus(),
                wo.getAssignedTo(),
                wo.getPriority(),
                wo.getRequesterId(),
                wo.getSlaDueDate(),
                wo.getClosedAt(),
                wo.getEscalationReason(),
                wo.getVersion(),
                wo.getCreatedAt(),
                wo.getUpdatedAt()
        );
    }
}
