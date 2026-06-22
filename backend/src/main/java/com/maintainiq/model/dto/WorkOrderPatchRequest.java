package com.maintainiq.model.dto;

public record WorkOrderPatchRequest(
        String status,
        Long assignedTo,
        Integer priority,
        String urgency,
        String reopenReason,
        String completionNotes,
        int version
) {
}
